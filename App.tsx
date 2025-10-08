import React, { useState } from 'react';
import { Header } from './components/Header';
import { Dashboard } from './components/Dashboard';
import { useAuth } from './contexts/AuthContext';
import { AuthPage } from './components/AuthPage';
import { AchievementsModal } from './components/AchievementsModal';

const App: React.FC = () => {
  const { 
    currentUser, 
    goals, 
    habits, 
    addGoal, 
    updateGoal, 
    deleteGoal, 
    addHabit, 
    toggleHabit, 
    deleteHabit 
  } = useAuth();
  
  const [isAchievementsModalOpen, setIsAchievementsModalOpen] = useState(false);

  if (!currentUser) {
    return <AuthPage />;
  }
  
  const completedGoals = goals.filter(g => g.progress === 100);

  return (
    <div className="min-h-screen bg-light dark:bg-dark text-text-light-primary dark:text-text-dark-primary font-sans">
      <Header onOpenAchievements={() => setIsAchievementsModalOpen(true)} />
      <main className="container mx-auto p-4 md:p-8">
        <Dashboard
          goals={goals}
          habits={habits}
          onAddGoal={addGoal}
          onUpdateGoal={updateGoal}
          onDeleteGoal={deleteGoal}
          onAddHabit={addHabit}
          onToggleHabit={toggleHabit}
          onDeleteHabit={deleteHabit}
        />
      </main>
      {isAchievementsModalOpen && (
        <AchievementsModal
            completedGoals={completedGoals}
            onDeleteGoal={deleteGoal}
            onClose={() => setIsAchievementsModalOpen(false)}
        />
      )}
    </div>
  );
};

export default App;