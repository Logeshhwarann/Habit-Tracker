import React, { useState, useRef, useEffect } from 'react';
import './BentoGrid.css';

const CheckIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"></polyline>
  </svg>
);
const PlusIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19"></line>
    <line x1="5" y1="12" x2="19" y2="12"></line>
  </svg>
);
const TrashIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6"></polyline>
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
  </svg>
);
const UndoIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 14 4 9 9 4"></polyline>
    <path d="M20 20v-7a4 4 0 0 0-4-4H4"></path>
  </svg>
);

export const HabitCard = ({ habit, onLog, onUndo, onDelete, spanClass = 'span-1x1' }) => {
  const [noteMode, setNoteMode] = useState(false);
  const [note, setNote] = useState('');
  const textareaRef = useRef(null);
  const cardRef = useRef(null);

  const streak = habit.current_streak || 0;
  const isDone = habit.is_completed_today;
  const accentColor = habit.color || 'var(--accent-1)';

  // Auto-focus textarea when note mode opens
  useEffect(() => {
    if (noteMode && textareaRef.current) textareaRef.current.focus();
  }, [noteMode]);

  // Close note panel when clicking outside the card
  useEffect(() => {
    if (!noteMode) return;
    const handleClickOutside = (e) => {
      if (cardRef.current && !cardRef.current.contains(e.target)) {
        setNote('');
        setNoteMode(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [noteMode]);

  const handleConfirmLog = () => {
    onLog(habit.id, note.trim());
    setNote('');
    setNoteMode(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) handleConfirmLog();
    if (e.key === 'Escape') { setNote(''); setNoteMode(false); }
  };

  return (
    /* 
      KEY FIX: overflow: visible when noteMode so the floating panel
      is not clipped. The decorative ::after circle will slightly overflow
      but that's acceptable — it's pointer-events: none anyway.
    */
    <div
      ref={cardRef}
      className={`bento-card ${spanClass}`}
      style={{
        '--card-accent': accentColor,
        background: isDone ? '#EDF7F2' : 'var(--surface)',
        /* Switch overflow when note panel is open so it floats outside */
        overflow: noteMode ? 'visible' : 'hidden',
        /* Raise z-index when note mode is open so it sits above neighbours */
        zIndex: noteMode ? 30 : 1,
      }}
    >
      <div className="bento-card-content">

        {/* ── Top row: Icon + action buttons ── */}
        <div className="habit-header">
          <div className="habit-icon">{habit.icon || '⭐'}</div>
          <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
            {isDone && (
              <button
                onClick={() => onUndo && onUndo(habit.id)}
                title="Undo today's log"
                className="icon-action-btn undo-btn"
              >
                <UndoIcon />
              </button>
            )}
            <button
              onClick={() => onDelete && onDelete(habit.id)}
              title="Delete Habit"
              className="icon-action-btn delete-btn"
            >
              <TrashIcon />
            </button>
          </div>
        </div>

        {/* ── Title & Status ── */}
        <div style={{ marginTop: '14px' }}>
          <h3 className="card-title" style={{ fontSize: '1.05rem' }}>{habit.title}</h3>
          <p className="card-subtitle" style={{
            marginTop: '3px',
            color: isDone ? '#3d7a5a' : 'var(--text-secondary)'
          }}>
            {isDone ? '✓ Done today' : 'Tap + to log'}
          </p>
        </div>

        {/* ── Streak display (hidden when note panel open) ── */}
        {!noteMode && (
          <div className="habit-streak" style={{ marginTop: 'auto' }}>
            <span className="streak-num" style={{
              color: streak >= 14 ? '#E07A5F' : streak >= 7 ? '#F4A261' : 'var(--text-primary)'
            }}>
              {streak}
            </span>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '0.6rem', fontWeight: 800, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.08em', lineHeight: 1 }}>day</span>
              <span style={{ fontSize: '0.6rem', fontWeight: 800, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.08em', lineHeight: 1, marginTop: '2px' }}>streak</span>
            </div>
            {streak >= 3 && (
              <span style={{ fontSize: '1.1rem', marginLeft: '4px' }}>
                {streak >= 14 ? '🔥' : streak >= 7 ? '⚡' : '✨'}
              </span>
            )}
          </div>
        )}

        {/* ── Log Button ── */}
        {!noteMode && (
          <button
            className={`log-btn ${isDone ? 'done' : ''}`}
            onClick={() => !isDone && setNoteMode(true)}
            title={isDone ? 'Completed! Use ↩ to undo' : 'Log this habit'}
          >
            {isDone ? <CheckIcon /> : <PlusIcon />}
          </button>
        )}

        {/* 
          ── Floating Note Panel ──
          Positioned absolutely BELOW the card (top: 100%) so it
          never gets clipped by overflow:hidden. Raised z-index.
        */}
        {noteMode && !isDone && (
          <div className="note-panel-float">
            <div className="note-panel-arrow" />
            <label className="note-label">
              📝 Add a note <span style={{ fontWeight: 500, textTransform: 'none', letterSpacing: 0 }}>(optional)</span>
            </label>
            <textarea
              ref={textareaRef}
              value={note}
              onChange={e => setNote(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="How did it go? Any thoughts..."
              rows={3}
              className="note-textarea"
            />
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={() => { setNote(''); setNoteMode(false); }}
                className="note-btn note-btn-cancel"
              >
                Cancel
              </button>
              <button onClick={handleConfirmLog} className="note-btn note-btn-confirm">
                ✓ Log It
              </button>
            </div>
            <p className="note-hint">Ctrl+Enter · Esc to cancel</p>
          </div>
        )}
      </div>
    </div>
  );
};
