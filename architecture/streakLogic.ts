/**
 * Habit Streak Logic - Backend Utility
 * 
 * Calculates `current_streak` and `longest_streak` based on an array of logged dates
 * and the habit's frequency configuration.
 */

type FrequencyType = 'DAILY' | 'WEEKLY_SPECIFIC_DAYS';

interface FrequencyConfig {
  type: FrequencyType;
  // 0 = Sunday, 1 = Monday, ... 6 = Saturday
  days?: number[]; 
}

/**
 * Normalizes a date string into a Date object stripped of time (midnight).
 */
const normalizeDate = (dateStr: string | Date): Date => {
  const d = new Date(dateStr);
  d.setHours(0, 0, 0, 0);
  return d;
};

/**
 * Checks if a specific date is a "required" day for the habit based on its configuration.
 */
const isRequiredDay = (date: Date, config: FrequencyConfig): boolean => {
  if (config.type === 'DAILY') return true;
  
  if (config.type === 'WEEKLY_SPECIFIC_DAYS' && config.days) {
    return config.days.includes(date.getDay());
  }
  
  return true; // Fallback
};

/**
 * Calculates streaks robustly by walking backward from today.
 * Skips days that are NOT required by the habit config.
 * 
 * @param loggedDates Array of date strings (e.g., '2023-10-25') where the habit was completed.
 * @param config The habit's frequency configuration.
 * @param today Reference date (defaults to today in user's local logical time).
 */
export const calculateStreaks = (
  loggedDates: string[], 
  config: FrequencyConfig,
  today: Date = new Date()
) => {
  // Sort descending and normalize
  const logs = [...new Set(loggedDates.map(d => normalizeDate(d).getTime()))].sort((a, b) => b - a);
  const logSet = new Set(logs);
  
  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 0;

  // 1. Calculate Current Streak
  // Walk backward day by day starting from today
  const currentDate = normalizeDate(today);
  
  // We check today. If it's not completed today, but it's required, streak is 0.
  // Wait, if today is required and not completed, the streak might still be active if the day isn't over.
  // Standard strict behavior: If today is required and missed, but yesterday was hit, 
  // current streak is technically active UNTIL today ends. For this logic, we assume standard historical walk.
  
  let walkDate = new Date(currentDate);
  
  while (true) {
    if (isRequiredDay(walkDate, config)) {
      if (logSet.has(walkDate.getTime())) {
        currentStreak++;
      } else {
        // If the missed day is TODAY, we don't break the streak immediately because the user has until midnight.
        if (walkDate.getTime() !== currentDate.getTime()) {
          break; // Streak broken on a past required day
        }
      }
    }
    // Move back one day
    walkDate.setDate(walkDate.getDate() - 1);
    
    // Safety break to prevent infinite loops on weird data
    if (currentStreak > 10000) break;
  }

  // 2. Calculate Longest Streak
  // Iterate through all historical required days from the oldest log to today
  if (logs.length > 0) {
    const oldestLogDate = new Date(logs[logs.length - 1]);
    let historicalWalkDate = new Date(oldestLogDate);
    
    while (historicalWalkDate.getTime() <= currentDate.getTime()) {
      if (isRequiredDay(historicalWalkDate, config)) {
        if (logSet.has(historicalWalkDate.getTime())) {
          tempStreak++;
          if (tempStreak > longestStreak) {
            longestStreak = tempStreak;
          }
        } else {
          tempStreak = 0;
        }
      }
      historicalWalkDate.setDate(historicalWalkDate.getDate() + 1);
    }
  }

  // Ensure longest streak is at least the current streak
  if (currentStreak > longestStreak) {
    longestStreak = currentStreak;
  }

  return {
    currentStreak,
    longestStreak
  };
};
