import express from 'express';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';
import db from './database.js';
import { calculateStreaks } from './streakLogic.js';

const app = express();
app.use(cors());
app.use(express.json());

// Helper to calculate logical local date based on user's timezone
const getLogicalDate = (timezone) => {
  const options = { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit' };
  const formatter = new Intl.DateTimeFormat('en-CA', options); // 'en-CA' gives YYYY-MM-DD
  const parts = formatter.formatToParts(new Date());
  const y = parts.find(p => p.type === 'year').value;
  const m = parts.find(p => p.type === 'month').value;
  const d = parts.find(p => p.type === 'day').value;
  return `${y}-${m}-${d}`;
};

// GET /api/habits - Fetch all habits with current streaks
app.get('/api/habits', (req, res) => {
  db.get('SELECT id, timezone FROM users LIMIT 1', (err, user) => {
    if (err || !user) return res.status(500).json({ error: 'User not found' });
    
    db.all(`SELECT * FROM habits WHERE user_id = ?`, [user.id], (err, habits) => {
      if (err) return res.status(500).json({ error: err.message });
      
      const logicalToday = getLogicalDate(user.timezone);
      
      // We need to fetch logs for each habit to calculate current states
      db.all(`SELECT habit_id, logged_date FROM habit_logs WHERE user_id = ?`, [user.id], (err, logs) => {
        if (err) return res.status(500).json({ error: err.message });
        
        const logsByHabit = logs.reduce((acc, log) => {
          if (!acc[log.habit_id]) acc[log.habit_id] = [];
          acc[log.habit_id].push(log.logged_date);
          return acc;
        }, {});

        const enrichedHabits = habits.map(h => {
          const habitLogs = logsByHabit[h.id] || [];
          const config = JSON.parse(h.frequency_config);
          const { currentStreak, longestStreak } = calculateStreaks(habitLogs, config, logicalToday);
          
          return {
            ...h,
            is_completed_today: habitLogs.includes(logicalToday),
            current_streak: currentStreak,
            longest_streak: longestStreak,
            log: habitLogs
          };
        });
        
        res.json(enrichedHabits);
      });
    });
  });
});

// POST /api/habits - Create a new habit
app.post('/api/habits', (req, res) => {
  const { title, icon, color, type = 'BINARY', frequency_config = { type: 'DAILY' } } = req.body;
  
  db.get('SELECT id FROM users LIMIT 1', (err, user) => {
    if (err || !user) return res.status(500).json({ error: 'User not found' });
    
    const habitId = uuidv4();
    const configStr = JSON.stringify(frequency_config);
    
    db.run(
      `INSERT INTO habits (id, user_id, title, icon, color, type, frequency_config) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [habitId, user.id, title, icon, color, type, configStr],
      function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: habitId, title, icon, color, type, frequency_config, current_streak: 0, longest_streak: 0, is_completed_today: false, log: [] });
      }
    );
  });
});

// POST /api/habits/:id/log - Log a completion
app.post('/api/habits/:id/log', (req, res) => {
  const habitId = req.params.id;
  
  db.get('SELECT id, timezone FROM users LIMIT 1', (err, user) => {
    if (err || !user) return res.status(500).json({ error: 'User not found' });

    const { notes = '' } = req.body || {};
    const logicalToday = getLogicalDate(user.timezone);
    const logId = uuidv4();

    db.run(
      `INSERT INTO habit_logs (id, habit_id, user_id, logged_date, notes) VALUES (?, ?, ?, ?, ?)`,
      [logId, habitId, user.id, logicalToday, notes.trim() || null],
      function (err) {
        if (err) {
          if (err.message.includes('UNIQUE constraint failed')) {
            return res.status(400).json({ error: 'Already logged today' });
          }
          return res.status(500).json({ error: err.message });
        }
        res.json({ success: true, logged_date: logicalToday, notes: notes.trim() || null });
      }
    );
  });
});

// GET /api/profile/analytics - Fetch 3-day history and 30-day analytics
app.get('/api/profile/analytics', (req, res) => {
  db.get('SELECT id, timezone FROM users LIMIT 1', (err, user) => {
    if (err || !user) return res.status(500).json({ error: 'User not found' });
    
    const todayStr = getLogicalDate(user.timezone);
    const today = new Date(todayStr);
    
    const d30 = new Date(today);
    d30.setDate(today.getDate() - 30);
    const str30 = d30.toISOString().split('T')[0];
    
    const d2 = new Date(today);
    d2.setDate(today.getDate() - 2); // 3 days inclusive (today, yesterday, day before)
    const str3 = d2.toISOString().split('T')[0];

    db.all(`SELECT h.id, h.title, h.icon, h.color, l.logged_date 
            FROM habits h 
            LEFT JOIN habit_logs l ON h.id = l.habit_id 
            WHERE h.user_id = ? AND l.logged_date >= ?
            ORDER BY l.logged_date DESC`, [user.id, str30], (err, logs) => {
      
      if (err) return res.status(500).json({ error: err.message });

      const habitCounts = {};
      const history3Days = {};
      
      db.all(`SELECT id, title, icon, color FROM habits WHERE user_id = ?`, [user.id], (err, habits) => {
        habits.forEach(h => {
          habitCounts[h.id] = { count: 0, title: h.title, icon: h.icon, color: h.color };
        });

        logs.forEach(log => {
          if (habitCounts[log.id]) {
            habitCounts[log.id].count++;
          }
          if (log.logged_date >= str3) {
            if (!history3Days[log.logged_date]) history3Days[log.logged_date] = [];
            history3Days[log.logged_date].push({ id: log.id, title: log.title, icon: log.icon, color: log.color });
          }
        });

        const sortedHabits = Object.values(habitCounts).sort((a, b) => b.count - a.count);
        const mostDone = sortedHabits[0] || null;
        const leastDone = sortedHabits.length > 1 ? sortedHabits[sortedHabits.length - 1] : null;

        res.json({
          mostDone,
          leastDone,
          history3Days
        });
      });
    });
  });
});

// DELETE /api/habits/:id/log - Undo today's log
app.delete('/api/habits/:id/log', (req, res) => {
  const habitId = req.params.id;
  db.get('SELECT id, timezone FROM users LIMIT 1', (err, user) => {
    if (err || !user) return res.status(500).json({ error: 'User not found' });
    const logicalToday = getLogicalDate(user.timezone);
    db.run(
      `DELETE FROM habit_logs WHERE habit_id = ? AND logged_date = ?`,
      [habitId, logicalToday],
      function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true, removed: this.changes });
      }
    );
  });
});

// DELETE /api/habits/:id - Delete a habit
app.delete('/api/habits/:id', (req, res) => {
  db.run(`DELETE FROM habits WHERE id = ?`, [req.params.id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    db.run(`DELETE FROM habit_logs WHERE habit_id = ?`, [req.params.id], (err2) => {
      res.json({ success: true });
    });
  });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
