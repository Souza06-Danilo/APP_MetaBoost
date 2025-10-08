import React, { useState } from 'react';
import { Habit } from '../types';
import { CheckIcon } from './icons/CheckIcon';
import { TrashIcon } from './icons/TrashIcon';
import { FireIcon } from './icons/FireIcon';
import { CalendarIcon } from './icons/CalendarIcon';
import { HabitHeatmap } from './HabitHeatmap';

interface HabitCardProps {
  habit: Habit;
  onToggle: () => void;
  onDelete: () => void;
}

const getTodayDateString = () => {
    const today = new Date();
    const offset = today.getTimezoneOffset();
    const localToday = new Date(today.getTime() - (offset*60*1000));
    return localToday.toISOString().split('T')[0];
}

export const HabitCard: React.FC<HabitCardProps> = ({ habit, onToggle, onDelete }) => {
  const [showHeatmap, setShowHeatmap] = useState(false);
  const isCompletedToday = habit.completionHistory.includes(getTodayDateString());

  return (
    <div
      className={`bg-light dark:bg-dark rounded-xl transition-all duration-300 shadow-light-convex dark:shadow-dark-convex ${showHeatmap ? 'ring-2 ring-primary/30' : ''}`}
    >
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center gap-4">
          <button
            onClick={onToggle}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 cursor-pointer flex-shrink-0 shadow-light-concave dark:shadow-dark-concave`}
            aria-label={isCompletedToday ? 'Mark as incomplete' : 'Mark as complete'}
          >
            <div className={`w-8 h-8 rounded-full transition-all duration-200 flex items-center justify-center ${isCompletedToday ? 'shadow-light-convex dark:shadow-dark-convex bg-gradient-to-br from-secondary to-green-400' : ''}`}>
                {isCompletedToday && <CheckIcon className="text-white"/>}
            </div>
          </button>
          <div className="flex flex-col">
            <p
              className={`font-medium transition-colors duration-300 ${
                isCompletedToday ? 'line-through text-text-light-secondary dark:text-text-dark-secondary' : 'text-text-light-primary dark:text-text-dark-primary'
              }`}
            >
              {habit.title}
            </p>
            <div className="flex items-center gap-4 text-xs text-text-light-secondary dark:text-text-dark-secondary">
                <span className="capitalize">{habit.frequency}</span>
                {habit.currentStreak > 0 && (
                    <div className="flex items-center gap-1 font-semibold text-amber-500">
                        <FireIcon className="w-4 h-4" />
                        <span>{habit.currentStreak} {habit.currentStreak > 1 ? 'dias' : 'dia'}</span>
                    </div>
                )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button 
            onClick={() => setShowHeatmap(s => !s)} 
            className="p-2 rounded-full transition-all duration-200 text-text-light-secondary hover:text-primary active:shadow-light-concave active:dark:shadow-dark-concave"
            aria-label="Toggle calendar view"
          >
            <CalendarIcon />
          </button>
          <button onClick={onDelete} className="p-2 rounded-full transition-all duration-200 text-text-light-secondary hover:text-red-500 active:shadow-light-concave active:dark:shadow-dark-concave">
            <TrashIcon />
          </button>
        </div>
      </div>
      {showHeatmap && (
        <div className="p-4 border-t border-gray-300/50 dark:border-gray-600/50">
            <HabitHeatmap completionHistory={habit.completionHistory} />
        </div>
      )}
    </div>
  );
};