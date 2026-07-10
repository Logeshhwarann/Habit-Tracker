-- PostgreSQL Database Schema for Scalable Habit Tracker

-- Extension for UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Users Table
-- Handles authentication references, profile data, and gamification state.
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255), -- Nullable if using OAuth
    display_name VARCHAR(100) NOT NULL,
    timezone VARCHAR(50) DEFAULT 'UTC', -- Critical for streak calculations
    total_xp INTEGER DEFAULT 0,
    level INTEGER DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Index for fast user lookups
CREATE INDEX idx_users_email ON users(email);

-- 2. Habits Table
-- Defines the core habit configurations. Uses JSONB for maximum flexibility in frequency logic.
CREATE TYPE habit_type AS ENUM ('BINARY', 'QUANTITATIVE', 'TIME_BASED');
CREATE TYPE time_of_day AS ENUM ('ANY', 'MORNING', 'AFTERNOON', 'EVENING');

CREATE TABLE habits (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(150) NOT NULL,
    description TEXT,
    type habit_type NOT NULL DEFAULT 'BINARY',
    target_value DECIMAL(10,2), -- e.g., 3.0 for "3 Liters", 30 for "30 mins"
    target_unit VARCHAR(50),    -- e.g., 'Liters', 'Mins'
    time_preference time_of_day DEFAULT 'ANY',
    
    -- JSONB allows dynamic frequency configurations.
    -- Example 1: {"type": "DAILY"}
    -- Example 2: {"type": "WEEKLY_SPECIFIC_DAYS", "days": [1, 3, 5]} (Mon, Wed, Fri)
    -- Example 3: {"type": "TIMES_PER_WEEK", "count": 4}
    frequency_config JSONB NOT NULL,
    
    -- Computed/Cached streak values to avoid heavy aggregate queries on load
    current_streak INTEGER DEFAULT 0,
    longest_streak INTEGER DEFAULT 0,
    
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Index to quickly fetch a user's active habits
CREATE INDEX idx_habits_user_active ON habits(user_id, is_active);

-- 3. Habit Logs Table
-- Tracks individual completion instances.
CREATE TABLE habit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    habit_id UUID NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- The logical date this log applies to in the USER's timezone.
    -- This prevents timezone travel from shifting logs.
    logged_date DATE NOT NULL,
    
    -- For quantitative/time-based habits (e.g., drank 1.5L out of 3L)
    value_logged DECIMAL(10,2), 
    is_completed BOOLEAN DEFAULT TRUE,
    
    xp_earned INTEGER DEFAULT 0,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- CRITICAL: Prevent duplicate completions for the same habit on the same logical day.
CREATE UNIQUE INDEX idx_habit_logs_unique_daily 
ON habit_logs(habit_id, logged_date);

-- Fast lookup for checking if a user completed habits today
CREATE INDEX idx_habit_logs_user_date ON habit_logs(user_id, logged_date);

-- 4. Achievements Table
-- The definitions of available badges/achievements
CREATE TABLE achievements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(100) UNIQUE NOT NULL,
    description TEXT NOT NULL,
    icon_url VARCHAR(255),
    xp_reward INTEGER DEFAULT 0,
    requirement_type VARCHAR(50), -- e.g., 'STREAK_LENGTH', 'TOTAL_LOGS'
    requirement_value INTEGER
);

-- 5. User Achievements Table
-- Tracks which achievements a user has unlocked
CREATE TABLE user_achievements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    achievement_id UUID NOT NULL REFERENCES achievements(id) ON DELETE CASCADE,
    unlocked_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- A user can only unlock a specific achievement once
CREATE UNIQUE INDEX idx_user_achievements_unique ON user_achievements(user_id, achievement_id);
