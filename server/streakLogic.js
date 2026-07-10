export const normalizeDate = (dateStr) => {
  const d = new Date(dateStr);
  d.setHours(0, 0, 0, 0);
  return d;
};

export const isRequiredDay = (date, config) => {
  if (config.type === 'DAILY') return true;
  if (config.type === 'WEEKLY_SPECIFIC_DAYS' && config.days) {
    return config.days.includes(date.getDay());
  }
  return true;
};

export const calculateStreaks = (loggedDates, config, todayStr) => {
  const today = new Date(todayStr);
  const logs = [...new Set(loggedDates.map(d => normalizeDate(d).getTime()))].sort((a, b) => b - a);
  const logSet = new Set(logs);
  
  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 0;

  const currentDate = normalizeDate(today);
  let walkDate = new Date(currentDate);
  
  while (true) {
    if (isRequiredDay(walkDate, config)) {
      if (logSet.has(walkDate.getTime())) {
        currentStreak++;
      } else {
        if (walkDate.getTime() !== currentDate.getTime()) {
          break;
        }
      }
    }
    walkDate.setDate(walkDate.getDate() - 1);
    if (currentStreak > 10000) break; // safety
  }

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

  if (currentStreak > longestStreak) {
    longestStreak = currentStreak;
  }

  return { currentStreak, longestStreak };
};
