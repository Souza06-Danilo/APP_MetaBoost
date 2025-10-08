import React from 'react';
import { Goal } from '../types';
import { TrophyIcon } from './icons/TrophyIcon';
import { AchievementCard } from './AchievementCard';

interface AchievementsProps {
  completedGoals: Goal[];
  onDeleteGoal: (id: number) => void;
}

export const Achievements: React.FC<AchievementsProps> = ({ completedGoals, onDeleteGoal }) => {
  // Sort goals by completion date, most recent first
  const sortedGoals = [...completedGoals].sort((a, b) => {
    if (a.completionDate && b.completionDate) {
      return new Date(b.completionDate).getTime() - new Date(a.completionDate).getTime();
    }
    return 0;
  });

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4 text-text-light-primary dark:text-text-dark-primary flex items-center gap-3">
        <TrophyIcon className="w-7 h-7 text-amber-400" /> Quadro de Conquistas
      </h2>
      {sortedGoals.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedGoals.map(goal => (
            <AchievementCard
              key={goal.id}
              goal={goal}
              onDelete={() => onDeleteGoal(goal.id)}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-12 rounded-xl shadow-light-concave dark:shadow-dark-concave">
          <p className="text-text-light-secondary dark:text-text-dark-secondary">
            Nenhuma meta concluída ainda. Continue progredindo para ganhar estrelas!
          </p>
        </div>
      )}
    </div>
  );
};
