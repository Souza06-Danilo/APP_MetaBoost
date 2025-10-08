import React from 'react';
import { Goal } from '../types';
import { EditIcon } from './icons/EditIcon';
import { TrashIcon } from './icons/TrashIcon';
import { CheckIcon } from './icons/CheckIcon';

interface GoalCardProps {
  goal: Goal;
  onEdit?: () => void;
  onDelete: () => void;
  isCompleted?: boolean;
}

const categoryColors: { [key: string]: string } = {
  'Saúde': 'bg-green-200 text-green-800 dark:bg-green-800/50 dark:text-green-200',
  'Carreira': 'bg-blue-200 text-blue-800 dark:bg-blue-800/50 dark:text-blue-200',
  'Educação': 'bg-yellow-200 text-yellow-800 dark:bg-yellow-800/50 dark:text-yellow-200',
  'Finanças': 'bg-purple-200 text-purple-800 dark:bg-purple-800/50 dark:text-purple-200',
  'Pessoal': 'bg-pink-200 text-pink-800 dark:bg-pink-800/50 dark:text-pink-200',
  'Tarefa Diária': 'bg-indigo-200 text-indigo-800 dark:bg-indigo-800/50 dark:text-indigo-200',
  'default': 'bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-200',
};

const NeumorphicButton: React.FC<{onClick?: () => void, children: React.ReactNode, className?: string, disabled?: boolean}> = ({ onClick, children, className, disabled }) => (
    <button onClick={onClick} disabled={disabled} className={`p-2 rounded-full transition-all duration-200 shadow-light-convex dark:shadow-dark-convex active:shadow-light-concave active:dark:shadow-dark-concave disabled:opacity-50 disabled:cursor-not-allowed ${className}`}>
        {children}
    </button>
);


export const GoalCard: React.FC<GoalCardProps> = ({ goal, onEdit, onDelete, isCompleted }) => {
  const colorClass = categoryColors[goal.category] || categoryColors['default'];
  
  return (
    <div className={`bg-light dark:bg-dark rounded-xl shadow-light-convex dark:shadow-dark-convex p-6 flex flex-col justify-between transition-all duration-300 hover:transform hover:-translate-y-1 relative ${isCompleted ? 'opacity-70' : ''}`}>
      {isCompleted && (
        <div className="absolute top-4 right-4 bg-secondary/80 text-white rounded-full p-1 shadow-md">
            <CheckIcon className="w-5 h-5" />
        </div>
      )}
      <div>
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-xl font-bold text-text-light-primary dark:text-text-dark-primary pr-8">{goal.title}</h3>
          <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full shadow-light-concave dark:shadow-dark-concave ${colorClass} flex-shrink-0`}>
            {goal.category}
          </span>
        </div>
        <p className="text-text-light-secondary dark:text-text-dark-secondary mb-4 text-sm">{goal.description}</p>
      </div>
      <div className="space-y-4">
         <div>
          <div className="flex justify-between mb-1">
            <span className="text-sm font-medium text-text-light-secondary dark:text-text-dark-secondary">Progresso</span>
            <span className={`text-sm font-medium ${isCompleted ? 'text-secondary' : 'text-primary'}`}>{goal.progress}%</span>
          </div>
          <div className="w-full rounded-full h-2.5 shadow-light-concave dark:shadow-dark-concave p-0.5">
            <div className={`h-1.5 rounded-full shadow-light-convex dark:shadow-dark-convex ${isCompleted ? 'bg-secondary' : 'bg-gradient-to-r from-primary to-secondary'}`} style={{ width: `${goal.progress}%` }}></div>
          </div>
        </div>
        <p className="text-sm text-text-light-secondary dark:text-text-dark-secondary">
          Prazo: {new Date(goal.dueDate).toLocaleDateString('pt-BR', {timeZone: 'UTC'})}
        </p>
        <div className="flex justify-end space-x-3">
            {!isCompleted && onEdit && (
                <NeumorphicButton onClick={onEdit} className="text-text-light-secondary hover:text-primary">
                    <EditIcon />
                </NeumorphicButton>
            )}
             <NeumorphicButton onClick={onDelete} className="text-text-light-secondary hover:text-red-500">
                <TrashIcon />
            </NeumorphicButton>
        </div>
      </div>
    </div>
  );
};