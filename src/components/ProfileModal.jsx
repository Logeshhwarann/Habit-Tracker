import React, { useState, useEffect } from 'react';

const API_URL = 'http://localhost:3001/api';

const formatDate = (dateStr) => {
  const d = new Date(dateStr + 'T00:00:00');
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const dayBefore = new Date(today);
  dayBefore.setDate(today.getDate() - 2);

  if (d.getTime() === today.getTime()) return 'Today';
  if (d.getTime() === yesterday.getTime()) return 'Yesterday';
  if (d.getTime() === dayBefore.getTime()) return '2 Days Ago';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

export const ProfileModal = ({ onClose }) => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await fetch(`${API_URL}/profile/analytics`);
        const data = await res.json();
        setAnalytics(data);
      } catch (e) {
        console.error('Failed to load analytics', e);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  const history3Days = analytics?.history3Days || {};
  const sortedDays = Object.keys(history3Days).sort((a, b) => new Date(b) - new Date(a));

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(28,27,25,0.5)',
        zIndex: 200,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px'
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: 'var(--bg)',
          border: '2px solid var(--border)',
          borderRadius: '20px',
          boxShadow: '8px 8px 0 var(--border)',
          width: '100%',
          maxWidth: '600px',
          maxHeight: '85vh',
          overflowY: 'auto',
          padding: '36px',
          display: 'flex',
          flexDirection: 'column',
          gap: '32px'
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h2 style={{ fontSize: '2rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '-0.04em' }}>
              My Profile
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '0.8rem', marginTop: '4px' }}>
              Analytics & History
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'transparent', border: '2px solid var(--border)',
              width: '40px', height: '40px', borderRadius: '10px',
              cursor: 'pointer', fontSize: '1.25rem', display: 'flex',
              alignItems: 'center', justifyContent: 'center',
              boxShadow: '3px 3px 0 var(--border)',
              fontFamily: 'Outfit, sans-serif'
            }}
          >
            ✕
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '48px 0', color: 'var(--text-secondary)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Loading analytics...
          </div>
        ) : (
          <>
            {/* ── 1-MONTH ANALYTICS ── */}
            <div>
              <div style={{
                display: 'flex', alignItems: 'center', gap: '12px',
                marginBottom: '16px', paddingBottom: '12px',
                borderBottom: '2px solid var(--border)'
              }}>
                <span style={{ fontSize: '1.25rem' }}>📊</span>
                <h3 style={{ fontSize: '1rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  30-Day Analysis
                </h3>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                {/* Most Done */}
                <div style={{
                  background: '#FFD177',
                  border: '2px solid var(--border)',
                  borderRadius: '14px',
                  boxShadow: '4px 4px 0 var(--border)',
                  padding: '20px'
                }}>
                  <p style={{ fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '12px', color: '#7a6010' }}>
                    🏆 Most Done
                  </p>
                  {analytics?.mostDone ? (
                    <>
                      <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>{analytics.mostDone.icon}</div>
                      <p style={{ fontWeight: 800, fontSize: '1.1rem', textTransform: 'uppercase', letterSpacing: '-0.02em' }}>
                        {analytics.mostDone.title}
                      </p>
                      <p style={{ fontSize: '0.85rem', fontWeight: 700, color: '#5a4a0a', marginTop: '4px', fontFamily: 'JetBrains Mono, monospace' }}>
                        {analytics.mostDone.count} times this month
                      </p>
                    </>
                  ) : (
                    <p style={{ fontWeight: 700, color: '#7a6010' }}>No data yet</p>
                  )}
                </div>

                {/* Least Done */}
                <div style={{
                  background: '#F5F3EC',
                  border: '2px solid var(--border)',
                  borderRadius: '14px',
                  boxShadow: '4px 4px 0 var(--border)',
                  padding: '20px'
                }}>
                  <p style={{ fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '12px', color: 'var(--text-secondary)' }}>
                    💤 Needs Work
                  </p>
                  {analytics?.leastDone ? (
                    <>
                      <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>{analytics.leastDone.icon}</div>
                      <p style={{ fontWeight: 800, fontSize: '1.1rem', textTransform: 'uppercase', letterSpacing: '-0.02em' }}>
                        {analytics.leastDone.title}
                      </p>
                      <p style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-secondary)', marginTop: '4px', fontFamily: 'JetBrains Mono, monospace' }}>
                        {analytics.leastDone.count} times this month
                      </p>
                    </>
                  ) : (
                    <p style={{ fontWeight: 700, color: 'var(--text-secondary)' }}>Add more habits</p>
                  )}
                </div>
              </div>
            </div>

            {/* ── 3-DAY HISTORY ── */}
            <div>
              <div style={{
                display: 'flex', alignItems: 'center', gap: '12px',
                marginBottom: '16px', paddingBottom: '12px',
                borderBottom: '2px solid var(--border)'
              }}>
                <span style={{ fontSize: '1.25rem' }}>📅</span>
                <h3 style={{ fontSize: '1rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Last 3 Days
                </h3>
              </div>

              {sortedDays.length === 0 ? (
                <div style={{
                  border: '2px dashed var(--border)',
                  borderRadius: '14px',
                  padding: '32px',
                  textAlign: 'center',
                  color: 'var(--text-secondary)',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  fontSize: '0.85rem',
                  letterSpacing: '0.05em'
                }}>
                  No activity logged in the last 3 days.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {sortedDays.map(date => (
                    <div
                      key={date}
                      style={{
                        border: '2px solid var(--border)',
                        borderRadius: '14px',
                        overflow: 'hidden',
                        boxShadow: '3px 3px 0 var(--border)'
                      }}
                    >
                      {/* Day Label */}
                      <div style={{
                        background: 'var(--text-primary)',
                        color: 'var(--bg)',
                        padding: '10px 18px',
                        fontWeight: 800,
                        fontSize: '0.8rem',
                        textTransform: 'uppercase',
                        letterSpacing: '0.08em',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}>
                        <span>{formatDate(date)}</span>
                        <span style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, fontSize: '0.75rem' }}>
                          {history3Days[date].length} habit{history3Days[date].length !== 1 ? 's' : ''}
                        </span>
                      </div>

                      {/* Habits completed that day */}
                      <div style={{ padding: '12px 18px', display: 'flex', flexWrap: 'wrap', gap: '10px', background: 'var(--surface)' }}>
                        {history3Days[date].map((habit, i) => (
                          <div
                            key={i}
                            style={{
                              display: 'flex', alignItems: 'center', gap: '8px',
                              background: 'var(--bg)',
                              border: '2px solid var(--border)',
                              borderRadius: '8px',
                              padding: '6px 12px',
                              fontWeight: 700,
                              fontSize: '0.85rem',
                              boxShadow: '2px 2px 0 var(--border)'
                            }}
                          >
                            <span>{habit.icon}</span>
                            <span style={{ textTransform: 'uppercase', letterSpacing: '0.02em', fontSize: '0.8rem' }}>
                              {habit.title}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
