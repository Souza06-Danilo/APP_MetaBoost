import React from 'react';
import { Goal } from '../types';
import { TrashIcon } from './icons/TrashIcon';
import { StarIcon } from './icons/StarIcon';

interface AchievementCardProps {
  goal: Goal;
  onDelete: () => void;
}

const getRating = (goal: Goal): { stars: number, label: string, color: string } => {
  if (!goal.completionDate) {
    return { stars: 0, label: 'Não finalizada', color: 'text-gray-400' };
  }
  
  if (goal.completionDate < goal.dueDate) {
    return { stars: 3, label: 'Antes do prazo', color: 'text-amber-400' };
  }
  if (goal.completionDate === goal.dueDate) {
    return { stars: 2, label: 'No prazo', color: 'text-slate-400' };
  }
  return { stars: 1, label: 'Após o prazo', color: 'text-orange-600' };
};

export const AchievementCard: React.FC<AchievementCardProps> = ({ goal, onDelete }) => {
  const rating = getRating(goal);

  return (
    <div className="bg-light dark:bg-dark rounded-xl shadow-light-convex dark:shadow-dark-convex p-6 flex flex-col justify-between transition-all duration-300 hover:transform hover:-translate-y-1 relative">
      <div>
        <div className="flex justify-center mb-3">
          {Array.from({ length: rating.stars }).map((_, index) => (
            <StarIcon key={index} className={`w-8 h-8 ${rating.color}`} />
          ))}
        </div>
        <p className={`text-center text-sm font-semibold mb-3 ${rating.color}`}>{rating.label}</p>
        
        <h3 className="text-lg font-bold text-center text-text-light-primary dark:text-text-dark-primary mb-2">{goal.title}</h3>

        <p className="text-xs text-center text-text-light-secondary dark:text-text-dark-secondary">
            Concluída em: {goal.completionDate ? new Date(goal.completionDate).toLocaleDateString('pt-BR', { timeZone: 'UTC' }) : 'N/A'}
        </p>
        <p className="text-xs text-center text-text-light-secondary dark:text-text-dark-secondary">
            Prazo: {new Date(goal.dueDate).toLocaleDateString('pt-BR', {timeZone: 'UTC'})}
        </p>

      </div>
      <div className="flex justify-end mt-4">
        <button onClick={onDelete} className="p-2 rounded-full transition-all duration-200 shadow-light-convex dark:shadow-dark-convex active:shadow-light-concave active:dark:shadow-dark-concave text-text-light-secondary hover:text-red-500">
          <TrashIcon />
        </button>
      </div>
    </div>
  );
};
