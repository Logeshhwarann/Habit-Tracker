import sqlite3 from 'sqlite3';
import { v4 as uuidv4 } from 'uuid';

const db = new sqlite3.Database('./habit_tracker.db', (err) => {
  if (err) {
    console.error('Error opening database', err.message);
  } else {
    console.log('Connected to the SQLite database.');
    
    // Initialize Tables
    db.serialize(() => {
      // Users
      db.run(`CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        display_name TEXT NOT NULL,
        timezone TEXT DEFAULT 'UTC',
        total_xp INTEGER DEFAULT 0,
        level INTEGER DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`);

      // Habits
      db.run(`CREATE TABLE IF NOT EXISTS habits (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        title TEXT NOT NULL,
        type TEXT NOT NULL DEFAULT 'BINARY',
        target_value REAL,
        target_unit TEXT,
        frequency_config TEXT NOT NULL, -- Stored as JSON string
        icon TEXT,
        color TEXT,
        current_streak INTEGER DEFAULT 0,
        longest_streak INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
      )`);

      // Habit Logs
      db.run(`CREATE TABLE IF NOT EXISTS habit_logs (
        id TEXT PRIMARY KEY,
        habit_id TEXT NOT NULL,
        user_id TEXT NOT NULL,
        logged_date TEXT NOT NULL, -- Format YYYY-MM-DD
        value_logged REAL,
        is_completed INTEGER DEFAULT 1, -- SQLite boolean
        notes TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (habit_id) REFERENCES habits(id),
        FOREIGN KEY (user_id) REFERENCES users(id),
        UNIQUE(habit_id, logged_date)
      )`, (err) => {
        if (err) {
          console.error('Error creating habit_logs table:', err);
        } else {
          // Add notes column if it doesn't exist
          db.run(`PRAGMA table_info(habit_logs)`, (err, columns) => {
            if (!err) {
              db.all(`PRAGMA table_info(habit_logs)`, (err, cols) => {
                if (!err && cols && !cols.some(c => c.name === 'notes')) {
                  db.run(`ALTER TABLE habit_logs ADD COLUMN notes TEXT`, (err) => {
                    if (err && !err.message.includes('duplicate column')) {
                      console.error('Error adding notes column:', err);
                    } else {
                      console.log('Notes column added to habit_logs');
                    }
                  });
                }
              });
            }
          });
        }
      });

      // Create a default user if none exists
      db.get('SELECT id FROM users LIMIT 1', (err, row) => {
        if (!row) {
          const defaultUserId = uuidv4();
          db.run(
            `INSERT INTO users (id, email, display_name, timezone) VALUES (?, ?, ?, ?)`,
            [defaultUserId, 'user@example.com', 'Habit Builder', Intl.DateTimeFormat().resolvedOptions().timeZone],
            (err) => {
              if (err) console.error('Error creating default user', err);
              else console.log('Default user created:', defaultUserId);
            }
          );
        }
      });
    });
  }
});

export default db;
