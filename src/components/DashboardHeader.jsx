import React from 'react';

export const DashboardHeader = ({ onAddClick, onProfileClick }) => {
  const dateOptions = { weekday: 'long', month: 'long', day: 'numeric' };
  const today = new Date().toLocaleDateString('en-US', dateOptions);

  return (
    <header style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '20px 40px',
      borderBottom: '2px solid var(--border)',
      background: 'var(--bg)',
      position: 'sticky',
      top: 0,
      zIndex: 50
    }}>
      {/* Left: Branding */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <div style={{
          width: '40px', height: '40px',
          background: 'var(--accent-1)',
          border: '2px solid var(--border)',
          borderRadius: '10px',
          boxShadow: '3px 3px 0 var(--border)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '1.25rem'
        }}>
          🔥
        </div>
        <div>
          <h1 style={{ fontSize: '1.25rem', fontWeight: 800, letterSpacing: '-0.03em', textTransform: 'uppercase' }}>
            Streak
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {today}
          </p>
        </div>
      </div>

      {/* Right: Actions */}
      <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
        {/* Profile Button */}
        <button
          onClick={onProfileClick}
          style={{
            background: 'var(--surface)',
            color: 'var(--text-primary)',
            border: '2px solid var(--border)',
            padding: '10px 20px',
            borderRadius: '10px',
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '3px 3px 0 var(--border)',
            transition: 'all 0.15s ease',
            fontSize: '0.875rem',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontFamily: 'Outfit, sans-serif'
          }}
          onMouseEnter={e => { e.currentTarget.style.transform = 'translate(-2px,-2px)'; e.currentTarget.style.boxShadow = '5px 5px 0 var(--border)'; }}
          onMouseLeave={e => { e.currentTarget.style.transform = 'translate(0,0)'; e.currentTarget.style.boxShadow = '3px 3px 0 var(--border)'; }}
        >
          <span style={{ fontSize: '1rem' }}>👤</span>
          Profile
        </button>

        {/* New Habit Button */}
        <button
          onClick={onAddClick}
          style={{
            background: 'var(--text-primary)',
            color: 'var(--bg)',
            border: '2px solid var(--border)',
            padding: '10px 20px',
            borderRadius: '10px',
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '3px 3px 0 var(--border)',
            transition: 'all 0.15s ease',
            fontSize: '0.875rem',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontFamily: 'Outfit, sans-serif'
          }}
          onMouseEnter={e => { e.currentTarget.style.transform = 'translate(-2px,-2px)'; e.currentTarget.style.boxShadow = '5px 5px 0 var(--border)'; }}
          onMouseLeave={e => { e.currentTarget.style.transform = 'translate(0,0)'; e.currentTarget.style.boxShadow = '3px 3px 0 var(--border)'; }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          New Habit
        </button>
      </div>
    </header>
  );
};
