import React from 'react';
import { Check, Flame, Droplets, BookOpen, Clock } from 'lucide-react';

// --- Types (Normally imported from types/index.ts) ---
type HabitType = 'BINARY' | 'QUANTITATIVE' | 'TIME_BASED';

interface Habit {
  id: string;
  title: string;
  type: HabitType;
  target_value?: number;
  target_unit?: string;
  current_streak: number;
  icon: 'water' | 'reading' | 'gym' | 'meditation';
  is_completed_today: boolean;
  progress_today?: number; // For quantitative habits
}

interface HabitsDashboardProps {
  habits: Habit[];
  onCompleteHabit: (id: string) => void;
  onUpdateProgress: (id: string, newProgress: number) => void;
}

// --- Component ---
export const HabitsDashboard: React.FC<HabitsDashboardProps> = ({
  habits,
  onCompleteHabit,
  onUpdateProgress
}) => {
  
  // Map string identifiers to React icons
  const renderIcon = (iconName: string) => {
    switch (iconName) {
      case 'water': return <Droplets className="w-5 h-5 text-blue-500" />;
      case 'reading': return <BookOpen className="w-5 h-5 text-indigo-500" />;
      case 'gym': return <Clock className="w-5 h-5 text-rose-500" />;
      default: return <Check className="w-5 h-5 text-gray-500" />;
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-6 bg-slate-900 rounded-3xl shadow-2xl border border-slate-800">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Today's Focus</h1>
          <p className="text-sm text-slate-400 mt-1 font-medium">Keep the momentum going!</p>
        </div>
        <div className="text-right">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-orange-500/10 text-orange-400 rounded-full text-xs font-bold uppercase tracking-wider">
            <Flame className="w-3.5 h-3.5" />
            Global Level 12
          </span>
        </div>
      </div>

      <div className="space-y-4">
        {habits.map((habit) => (
          <div 
            key={habit.id}
            className={`relative overflow-hidden flex flex-col p-4 rounded-2xl transition-all duration-300 border ${
              habit.is_completed_today 
                ? 'bg-emerald-500/10 border-emerald-500/20' 
                : 'bg-slate-800/50 border-slate-700/50 hover:bg-slate-800 hover:border-slate-600'
            }`}
          >
            {/* Top row: Icon, Title, Streak, Checkbox */}
            <div className="flex items-center gap-4">
              <div className="flex-shrink-0 p-3 bg-slate-900 rounded-xl border border-slate-700 shadow-inner">
                {renderIcon(habit.icon)}
              </div>
              
              <div className="flex-grow min-w-0">
                <h3 className={`text-base font-semibold truncate transition-colors ${
                  habit.is_completed_today ? 'text-emerald-400' : 'text-slate-200'
                }`}>
                  {habit.title}
                </h3>
                
                {/* Streak Counter */}
                <div className="flex items-center gap-1.5 mt-1 text-sm font-medium text-slate-500">
                  <Flame className={`w-4 h-4 ${habit.current_streak > 2 ? 'text-orange-500' : 'text-slate-600'}`} />
                  <span className={habit.current_streak > 2 ? 'text-orange-400' : ''}>
                    {habit.current_streak} day streak
                  </span>
                </div>
              </div>

              {/* Quick Complete Action */}
              <button 
                onClick={() => onCompleteHabit(habit.id)}
                disabled={habit.is_completed_today}
                className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 ${
                  habit.is_completed_today 
                    ? 'bg-emerald-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.4)]' 
                    : 'bg-slate-700 text-slate-400 hover:bg-slate-600 hover:text-white border-2 border-slate-600'
                }`}
              >
                <Check className={`w-6 h-6 transition-transform ${habit.is_completed_today ? 'scale-110' : 'scale-100'}`} strokeWidth={3} />
              </button>
            </div>

            {/* Bottom Row: Quantitative Progress Bar */}
            {(habit.type === 'QUANTITATIVE' || habit.type === 'TIME_BASED') && (
              <div className="mt-4 pl-[4.5rem] pr-16">
                <div className="flex justify-between text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">
                  <span>Progress</span>
                  <span>
                    {habit.progress_today || 0} / {habit.target_value} {habit.target_unit}
                  </span>
                </div>
                <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden shadow-inner">
                  <div 
                    className={`h-full rounded-full transition-all duration-500 ease-out ${
                      habit.is_completed_today 
                        ? 'bg-gradient-to-r from-emerald-400 to-emerald-500' 
                        : 'bg-gradient-to-r from-blue-500 to-indigo-500'
                    }`}
                    style={{ width: `${Math.min(((habit.progress_today || 0) / (habit.target_value || 1)) * 100, 100)}%` }}
                  />
                </div>
                
                {/* Micro-interaction controls (simulate updating progress) */}
                {!habit.is_completed_today && (
                  <div className="flex gap-2 mt-3">
                    <button 
                      onClick={() => onUpdateProgress(habit.id, (habit.progress_today || 0) + 1)}
                      className="px-3 py-1 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-md text-xs font-medium transition-colors"
                    >
                      +1 {habit.target_unit}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default HabitsDashboard;
