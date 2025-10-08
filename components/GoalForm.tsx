import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Goal, Habit } from '../types';
import { suggestHabitsForGoal } from '../services/geminiService';
import { LightbulbIcon } from './icons/LightbulbIcon';
import { PlusIcon } from './icons/PlusIcon';

interface GoalFormProps {
  onClose: () => void;
  onAddGoal: (goal: Omit<Goal, 'id' | 'progress'> & { progress: number }) => void;
  onUpdateGoal: (goal: Goal) => void;
  onAddHabit: (habit: Omit<Habit, 'id' | 'currentStreak' | 'completionHistory'>) => void;
  existingGoal: Goal | null;
}

type SuggestedHabit = Omit<Habit, 'id' | 'currentStreak' | 'completionHistory'>;

export const GoalForm: React.FC<GoalFormProps> = ({
  onClose,
  onAddGoal,
  onUpdateGoal,
  onAddHabit,
  existingGoal,
}) => {
  const [title, setTitle] = useState(existingGoal?.title || '');
  const [description, setDescription] = useState(existingGoal?.description || '');
  const [dueDate, setDueDate] = useState(existingGoal?.dueDate || '');
  const [category, setCategory] = useState(existingGoal?.category || 'Saúde');
  const [progress, setProgress] = useState(existingGoal?.progress || 0);

  const [suggestedHabits, setSuggestedHabits] = useState<SuggestedHabit[]>([]);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [addedHabits, setAddedHabits] = useState<string[]>([]);

  const debouncedSuggestHabits = useCallback((t: string, d: string) => {
    if (t.length < 5) return;
    setIsSuggesting(true);
    suggestHabitsForGoal(t, d)
      .then(setSuggestedHabits)
      .finally(() => setIsSuggesting(false));
  }, []);
  
  const debouncedApiCall = useMemo(() => {
    let timeoutId: NodeJS.Timeout;
    return (t: string, d: string) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        debouncedSuggestHabits(t, d);
      }, 1000); // 1-second debounce
    };
  }, [debouncedSuggestHabits]);

  useEffect(() => {
    if (!existingGoal) {
      debouncedApiCall(title, description);
    }
  }, [title, description, existingGoal, debouncedApiCall]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const goalData = { title, description, dueDate, category };
    if (existingGoal) {
      onUpdateGoal({ ...goalData, id: existingGoal.id, progress });
    } else {
      onAddGoal({ ...goalData, progress: 0 });
    }
    onClose();
  };

  const handleAddHabit = (habit: SuggestedHabit) => {
    onAddHabit(habit);
    setAddedHabits(prev => [...prev, habit.title]);
  };

  const inputClass = "mt-1 block w-full px-3 py-2 bg-light dark:bg-dark border-none rounded-md shadow-light-concave dark:shadow-dark-concave focus:outline-none focus:ring-2 focus:ring-primary";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <h2 className="text-2xl font-bold text-text-light-primary dark:text-text-dark-primary">
        {existingGoal ? 'Editar Meta' : 'Nova Meta'}
      </h2>
      
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-text-light-secondary dark:text-text-dark-secondary">Título</label>
        <input
          type="text"
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className={inputClass}
          required
        />
      </div>

      <div>
        <label htmlFor="description" className="block text-sm font-medium text-text-light-secondary dark:text-text-dark-secondary">Descrição</label>
        <textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className={inputClass}
          required
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
            <label htmlFor="dueDate" className="block text-sm font-medium text-text-light-secondary dark:text-text-dark-secondary">Prazo</label>
            <input
              type="date"
              id="dueDate"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className={inputClass}
              required
            />
        </div>
        <div>
            <label htmlFor="category" className="block text-sm font-medium text-text-light-secondary dark:text-text-dark-secondary">Categoria</label>
            <select
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={inputClass}
            >
              <option>Saúde</option>
              <option>Carreira</option>
              <option>Educação</option>
              <option>Finanças</option>
              <option>Pessoal</option>
              <option>Tarefa Diária</option>
            </select>
        </div>
      </div>
      
       {existingGoal && (
        <div>
            <label htmlFor="progress" className="block text-sm font-medium text-text-light-secondary dark:text-text-dark-secondary">Progresso ({progress}%)</label>
            <input
                type="range"
                id="progress"
                min="0"
                max="100"
                value={progress}
                onChange={(e) => setProgress(Number(e.target.value))}
                className="mt-1 w-full h-2 rounded-lg appearance-none cursor-pointer accent-primary shadow-light-concave dark:shadow-dark-concave"
            />
        </div>
      )}

      {!existingGoal && (
        <div className="space-y-3 rounded-xl p-4 shadow-light-concave dark:shadow-dark-concave">
            <div className="flex items-center gap-2 text-secondary">
                <LightbulbIcon />
                <h3 className="text-lg font-semibold">Sugestões de Hábitos (IA)</h3>
            </div>
            {isSuggesting && <p className="text-sm text-text-light-secondary dark:text-text-dark-secondary">Gerando sugestões...</p>}
            {suggestedHabits.length > 0 && (
                 <div className="space-y-2">
                 {suggestedHabits.map((habit, index) => {
                   const isAdded = addedHabits.includes(habit.title);
                   return (
                     <div key={index} className="flex justify-between items-center bg-light dark:bg-dark p-3 rounded-md shadow-light-convex dark:shadow-dark-convex">
                       <p className="text-sm">{habit.title} <span className="text-xs text-gray-400">({habit.frequency})</span></p>
                       <button
                         type="button"
                         onClick={() => handleAddHabit(habit)}
                         disabled={isAdded}
                         className="flex items-center gap-1 text-sm text-primary disabled:text-gray-400 disabled:cursor-not-allowed hover:underline"
                       >
                         {isAdded ? 'Adicionado' : <><PlusIcon className="w-4 h-4" /> Adicionar</>}
                       </button>
                     </div>
                   );
                 })}
               </div>
            )}
        </div>
      )}

      <div className="flex justify-end space-x-4">
        <button
          type="button"
          onClick={onClose}
          className="py-2 px-4 rounded-md shadow-light-convex dark:shadow-dark-convex text-sm font-medium text-text-light-primary dark:text-text-dark-primary active:shadow-light-concave active:dark:shadow-dark-concave"
        >
          Cancelar
        </button>
        <button
          type="submit"
          className="py-2 px-4 rounded-md shadow-light-convex dark:shadow-dark-convex text-sm font-medium text-white bg-primary active:shadow-light-concave active:dark:shadow-dark-concave"
        >
          {existingGoal ? 'Salvar Alterações' : 'Criar Meta'}
        </button>
      </div>
    </form>
  );
};