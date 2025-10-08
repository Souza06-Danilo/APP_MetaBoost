import React, { useState, useMemo } from 'react';
import { Goal, Habit } from '../types';
import { GoalCard } from './GoalCard';
import { HabitCard } from './HabitCard';
import { Modal } from './Modal';
import { GoalForm } from './GoalForm';
import { PlusIcon } from './icons/PlusIcon';
import { Overview } from './Overview';
import { DailySuggestions } from './DailySuggestions';
import { ArchiveIcon } from './icons/ArchiveIcon';

interface DashboardProps {
  goals: Goal[];
  habits: Habit[];
  onAddGoal: (goal: Omit<Goal, 'id'>) => void;
  onUpdateGoal: (goal: Goal) => void;
  onDeleteGoal: (id: number) => void;
  onAddHabit: (habit: Omit<Habit, 'id' | 'completed' | 'currentStreak' | 'completionHistory'>) => void;
  onToggleHabit: (id: number) => void;
  onDeleteHabit: (id: number) => void;
}

type Tab = 'overview' | 'management' | 'history' | 'suggestions';

export const Dashboard: React.FC<DashboardProps> = (props) => {
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);

  const { activeGoals, completedGoals } = useMemo(() => {
    const active = props.goals.filter(g => g.progress < 100);
    const completed = props.goals.filter(g => g.progress === 100);
    return { activeGoals: active, completedGoals: completed };
  }, [props.goals]);

  const handleOpenAddGoalModal = () => {
    setEditingGoal(null);
    setIsGoalModalOpen(true);
  };

  const handleOpenEditGoalModal = (goal: Goal) => {
    setEditingGoal(goal);
    setIsGoalModalOpen(true);
  };

  const getTabClass = (tabName: Tab) => {
    return activeTab === tabName
      ? 'shadow-light-concave dark:shadow-dark-concave text-primary'
      : 'shadow-light-convex dark:shadow-dark-convex text-text-light-secondary dark:text-text-dark-secondary hover:text-primary';
  };

  return (
    <div className="space-y-8">
      <div className="rounded-xl p-2 shadow-light-concave dark:shadow-dark-concave">
        <nav className="flex flex-col sm:flex-row sm:space-x-2" aria-label="Tabs">
          <button onClick={() => setActiveTab('overview')} className={`flex-1 whitespace-nowrap py-3 px-1 font-medium text-lg transition-all duration-300 rounded-lg ${getTabClass('overview')}`}>
            Visão Geral
          </button>
          <button onClick={() => setActiveTab('management')} className={`flex-1 whitespace-nowrap py-3 px-1 font-medium text-lg transition-all duration-300 rounded-lg ${getTabClass('management')}`}>
            Gerenciamento
          </button>
          <button onClick={() => setActiveTab('history')} className={`flex-1 whitespace-nowrap py-3 px-1 font-medium text-lg transition-all duration-300 rounded-lg ${getTabClass('history')}`}>
            Histórico
          </button>
          <button onClick={() => setActiveTab('suggestions')} className={`flex-1 whitespace-nowrap py-3 px-1 font-medium text-lg transition-all duration-300 rounded-lg ${getTabClass('suggestions')}`}>
            Sugestões
          </button>
        </nav>
      </div>
      
      {activeTab === 'overview' && <Overview goals={props.goals} habits={props.habits} />}
      
      {activeTab === 'management' && (
        <>
           <div>
             <div className="flex justify-between items-center mb-4">
               <h2 className="text-2xl font-bold text-text-light-primary dark:text-text-dark-primary">Metas Ativas</h2>
               <button
                 onClick={handleOpenAddGoalModal}
                 className="flex items-center gap-2 bg-light dark:bg-dark text-primary font-bold py-2 px-4 rounded-lg transition-all duration-300 shadow-light-convex dark:shadow-dark-convex active:shadow-light-concave active:dark:shadow-dark-concave"
               >
                 <PlusIcon />
                 Nova Meta
               </button>
             </div>
             {activeGoals.length > 0 ? (
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                 {activeGoals.map(goal => (
                   <GoalCard
                     key={goal.id}
                     goal={goal}
                     onEdit={() => handleOpenEditGoalModal(goal)}
                     onDelete={() => props.onDeleteGoal(goal.id)}
                   />
                 ))}
               </div>
             ) : (
               <div className="text-center py-12 rounded-xl shadow-light-concave dark:shadow-dark-concave">
                 <p className="text-text-light-secondary dark:text-text-dark-secondary">Nenhuma meta ativa. Crie uma para começar!</p>
               </div>
             )}
           </div>
     
           <div>
             <h2 className="text-2xl font-bold mb-4 text-text-light-primary dark:text-text-dark-primary">Meus Hábitos</h2>
             {props.habits.length > 0 ? (
                <div className="space-y-4">
                  {props.habits.map(habit => (
                    <HabitCard
                      key={habit.id}
                      habit={habit}
                      onToggle={() => props.onToggleHabit(habit.id)}
                      onDelete={() => props.onDeleteHabit(habit.id)}
                    />
                  ))}
                </div>
             ) : (
               <div className="text-center py-12 rounded-xl shadow-light-concave dark:shadow-dark-concave">
                  <p className="text-text-light-secondary dark:text-text-dark-secondary">Você ainda não tem hábitos. Crie metas para receber sugestões!</p>
                </div>
             )}
           </div>
        </>
      )}

      {activeTab === 'history' && (
        <div>
          <h2 className="text-2xl font-bold mb-4 text-text-light-primary dark:text-text-dark-primary flex items-center gap-3">
            <ArchiveIcon className="w-6 h-6" /> Histórico de Metas Concluídas
          </h2>
          {completedGoals.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {completedGoals.map(goal => (
                <GoalCard
                  key={goal.id}
                  goal={goal}
                  onDelete={() => props.onDeleteGoal(goal.id)}
                  isCompleted={true}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 rounded-xl shadow-light-concave dark:shadow-dark-concave">
              <p className="text-text-light-secondary dark:text-text-dark-secondary">Nenhuma meta foi concluída ainda.</p>
            </div>
          )}
        </div>
      )}

      {activeTab === 'suggestions' && (
        <DailySuggestions activeGoals={activeGoals} onAddGoal={props.onAddGoal} />
      )}

      {isGoalModalOpen && (
        <Modal onClose={() => setIsGoalModalOpen(false)}>
          <GoalForm
            onClose={() => setIsGoalModalOpen(false)}
            onAddGoal={props.onAddGoal}
            onUpdateGoal={props.onUpdateGoal}
            onAddHabit={props.onAddHabit}
            existingGoal={editingGoal}
          />
        </Modal>
      )}
    </div>
  );
};