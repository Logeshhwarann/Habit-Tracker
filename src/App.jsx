import React, { useState, useEffect } from 'react';
import { DashboardHeader } from './components/DashboardHeader';
import { BentoGrid } from './components/BentoGrid';
import { ProfileModal } from './components/ProfileModal';
import './index.css';

const ICONS = ['🏃','💧','📖','🧘','🥗','💪','🎨','✍️','🎵','🌿','🛌','🧠','🚴','🏊','🌅','☕','🎯','🦷','🧹','💊','🛶','🌙','🏋️','🥛'];
const COLORS = ['var(--accent-1)', 'var(--accent-2)', 'var(--accent-3)', 'var(--accent-4)', 'var(--accent-5)', 'var(--accent-6)'];
const API_URL = 'http://localhost:3001/api';

// Brutalist inline styles for the modal
const INPUT_STYLE = {
  width: '100%', padding: '12px 16px',
  borderRadius: '10px',
  background: 'var(--bg)',
  border: '2px solid var(--border)',
  color: 'var(--text-primary)',
  marginBottom: '20px',
  fontSize: '1rem',
  fontWeight: 600,
  fontFamily: 'Outfit, sans-serif',
  outline: 'none',
  boxShadow: '3px 3px 0 var(--border)'
};

const BTN_PRIMARY = {
  flex: 1, padding: '12px 20px',
  borderRadius: '10px',
  background: 'var(--text-primary)',
  border: '2px solid var(--border)',
  color: 'var(--bg)',
  cursor: 'pointer',
  fontWeight: 800,
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  fontSize: '0.875rem',
  fontFamily: 'Outfit, sans-serif',
  boxShadow: '3px 3px 0 var(--border)',
  transition: 'all 0.15s ease'
};

const BTN_SECONDARY = {
  ...BTN_PRIMARY,
  background: 'var(--bg)',
  color: 'var(--text-primary)',
};

function App() {
  const [habits, setHabits] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [newHabitName, setNewHabitName] = useState('');
  const [selectedIcon, setSelectedIcon] = useState(ICONS[0]);

  const fetchHabits = async () => {
    try {
      const res = await fetch(`${API_URL}/habits`);
      const data = await res.json();
      setHabits(data);
    } catch (e) {
      console.error('Failed to fetch habits', e);
    }
  };

  useEffect(() => { fetchHabits(); }, []);

  const handleAddHabit = async () => {
    if (!newHabitName.trim()) return;
    const color = COLORS[habits.length % COLORS.length];
    try {
      const res = await fetch(`${API_URL}/habits`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newHabitName.trim(),
          icon: selectedIcon,
          color,
          type: 'BINARY',
          frequency_config: { type: 'DAILY' }
        })
      });
      const newHabit = await res.json();
      setHabits(prev => [...prev, newHabit]);
      setNewHabitName('');
      setSelectedIcon(ICONS[0]);
      setIsModalOpen(false);
    } catch (e) {
      console.error('Failed to create habit', e);
    }
  };

  const handleLogHabit = async (id, notes = '') => {
    // Optimistic update
    setHabits(prev => prev.map(h => h.id === id
      ? { ...h, is_completed_today: true, current_streak: h.current_streak + (h.is_completed_today ? 0 : 1) }
      : h
    ));
    try {
      const response = await fetch(`${API_URL}/habits/${id}/log`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes })
      });
      const result = await response.json();
      if (!response.ok) {
        console.error('Log failed:', result.error);
        // Revert on error
        fetchHabits();
        return;
      }
      // Wait longer to ensure database write is complete
      setTimeout(fetchHabits, 600);
    } catch (e) {
      console.error('Failed to log habit', e);
      fetchHabits();
    }
  };

  const handleDeleteHabit = async (id) => {
    if (!confirm('Delete this habit permanently?')) return;
    setHabits(prev => prev.filter(h => h.id !== id));
    try {
      await fetch(`${API_URL}/habits/${id}`, { method: 'DELETE' });
    } catch (e) {
      console.error('Failed to delete habit', e);
    }
  };

  return (
    <>
      <DashboardHeader
        onAddClick={() => setIsModalOpen(true)}
        onProfileClick={() => setIsProfileOpen(true)}
      />

      <main style={{ flex: 1 }}>
        <BentoGrid habits={habits} onLog={handleLogHabit} onDelete={handleDeleteHabit} />
      </main>

      {/* ── Profile Modal ── */}
      {isProfileOpen && <ProfileModal onClose={() => setIsProfileOpen(false)} />}

      {/* ── Add Habit Modal ── */}
      {isModalOpen && (
        <div
          onClick={() => setIsModalOpen(false)}
          style={{
            position: 'fixed', inset: 0,
            background: 'rgba(28,27,25,0.5)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 200, padding: '24px'
          }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              background: 'var(--bg)',
              border: '2px solid var(--border)',
              borderRadius: '20px',
              boxShadow: '8px 8px 0 var(--border)',
              padding: '36px',
              width: '100%',
              maxWidth: '420px'
            }}
          >
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '-0.03em', marginBottom: '28px' }}>
              New Habit
            </h2>

            <label style={{ display: 'block', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '0.75rem', marginBottom: '10px', color: 'var(--text-secondary)' }}>
              Pick an Icon
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '12px', marginBottom: '24px' }}>
              {ICONS.slice(0, 12).map(icon => (
                <button
                  key={icon}
                  onClick={() => setSelectedIcon(icon)}
                  style={{
                    fontSize: '2rem', padding: '8px', borderRadius: '12px',
                    background: icon === selectedIcon ? 'var(--accent-1)' : 'var(--surface)',
                    border: `2px solid var(--border)`,
                    cursor: 'pointer',
                    boxShadow: icon === selectedIcon ? '2px 2px 0 var(--border)' : 'none',
                    transform: icon === selectedIcon ? 'translate(-1px,-1px)' : 'none',
                    transition: 'all 0.1s ease',
                    width: '100%',
                    aspectRatio: '1',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    lineHeight: '1',
                    overflow: 'hidden'
                  }}
                >
                  {icon}
                </button>
              ))}
            </div>

            <label style={{ display: 'block', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '0.75rem', marginBottom: '10px', color: 'var(--text-secondary)' }}>
              Habit Name
            </label>
            <input
              value={newHabitName}
              onChange={e => setNewHabitName(e.target.value)}
              placeholder="e.g. Drink Water"
              style={INPUT_STYLE}
              onKeyDown={e => e.key === 'Enter' && handleAddHabit()}
              autoFocus
            />

            <div style={{ display: 'flex', gap: '12px', marginTop: '4px' }}>
              <button onClick={() => setIsModalOpen(false)} style={BTN_SECONDARY}>
                Cancel
              </button>
              <button onClick={handleAddHabit} style={BTN_PRIMARY}>
                Create Habit
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default App;
