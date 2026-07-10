export const loadHabits = () => {
  try {
    const data = localStorage.getItem('advanced_habits');
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
};

export const saveHabits = (habits) => {
  try {
    localStorage.setItem('advanced_habits', JSON.stringify(habits));
  } catch (e) {
    console.error('Failed to save habits', e);
  }
};

export const generateId = () => Math.random().toString(36).substr(2, 9);

export const getTodayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const calculateStreak = (log) => {
  if (!log || log.length === 0) return 0;
  let s = 0;
  const d = new Date();
  while (true) {
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    if (log.includes(k)) {
      s++;
      d.setDate(d.getDate() - 1);
    } else {
      break;
    }
  }
  return s;
};
