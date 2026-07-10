import React from 'react';
import { HabitCard } from './HabitCard';
import './BentoGrid.css';

export const BentoGrid = ({ habits, onLog, onDelete }) => {
  const completedToday = habits.filter(h => h.is_completed_today).length;
  const total = habits.length;
  const pct = total ? Math.round((completedToday / total) * 100) : 0;

  // Total streak across all habits
  const totalStreak = habits.reduce((sum, h) => sum + (h.current_streak || 0), 0);

  return (
    <div className="bento-container">
      {/* ── Hero Card ── */}
      <div className="glass-panel bento-card span-2x1 hero-card">
        <div className="bento-card-content" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <p className="card-subtitle" style={{ color: '#7a6010' }}>Today's Score</p>
            <div className="hero-score">{pct}%</div>
            <p style={{ marginTop: '10px', fontWeight: 700, fontSize: '0.9rem', color: '#7a6010', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              {completedToday} / {total} done
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p className="card-subtitle" style={{ color: '#7a6010' }}>Total Streak Pts</p>
            <div style={{
              fontSize: '4rem',
              fontWeight: 800,
              fontFamily: 'JetBrains Mono, monospace',
              lineHeight: 1,
              color: '#1C1B19',
              marginTop: '8px'
            }}>
              {totalStreak}
            </div>
            <p style={{ fontWeight: 700, fontSize: '0.9rem', color: '#7a6010', marginTop: '10px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>🔥 days combined</p>
          </div>
        </div>
      </div>

      {/* ── Habit Cards ── */}
      {habits.map((habit, index) => {
        const spans = ['span-1x2', 'span-1x1', 'span-1x1', 'span-1x1', 'span-1x2', 'span-1x1'];
        const spanClass = spans[index % spans.length];
        return (
          <HabitCard
            key={habit.id}
            habit={habit}
            onLog={onLog}
            onDelete={onDelete}
            spanClass={spanClass}
          />
        );
      })}

      {/* ── Empty State ── */}
      {habits.length === 0 && (
        <div className="bento-card span-2x1" style={{
          border: '2px dashed var(--border)',
          background: 'transparent',
          borderRadius: '16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'column',
          gap: '12px'
        }}>
          <span style={{ fontSize: '3rem' }}>🌱</span>
          <h3 style={{ fontWeight: 800, textTransform: 'uppercase', letterSpacing: '-0.02em' }}>Start Your Journey</h3>
          <p style={{ color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', fontSize: '0.8rem', letterSpacing: '0.05em' }}>Click "New Habit" to begin</p>
        </div>
      )}
    </div>
  );
};
