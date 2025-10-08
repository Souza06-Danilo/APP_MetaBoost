import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { Goal, Habit } from '../types';

// --- Helper Functions for Date and Streak ---
const getTodayDateString = () => {
    const today = new Date();
    const offset = today.getTimezoneOffset();
    const localToday = new Date(today.getTime() - (offset * 60 * 1000));
    return localToday.toISOString().split('T')[0];
}

const calculateStreak = (history: string[]): number => {
    if (!history || history.length === 0) return 0;

    const uniqueDates = [...new Set(history)].sort().reverse();
    const todayStr = getTodayDateString();
    
    const today = new Date(todayStr);
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    let mostRecentDateIndex = uniqueDates.findIndex(date => date === todayStr || date === yesterdayStr);
    
    if (mostRecentDateIndex === -1) return 0;
    
    let streak = 1;
    let lastDate = new Date(uniqueDates[mostRecentDateIndex]);
    
    for (let i = mostRecentDateIndex + 1; i < uniqueDates.length; i++) {
        const currentDate = new Date(uniqueDates[i]);
        const expectedPreviousDate = new Date(lastDate);
        expectedPreviousDate.setDate(lastDate.getDate() - 1);

        if (currentDate.toISOString().split('T')[0] === expectedPreviousDate.toISOString().split('T')[0]) {
            streak++;
            lastDate = currentDate;
        } else {
            break;
        }
    }

    return streak;
}


interface AuthContextType {
  currentUser: string | null;
  login: (username: string, pass: string) => boolean;
  register: (username: string, pass: string) => boolean;
  logout: () => void;
  goals: Goal[];
  habits: Habit[];
  addGoal: (goal: Omit<Goal, 'id'>) => void;
  updateGoal: (updatedGoal: Goal) => void;
  deleteGoal: (goalId: number) => void;
  addHabit: (habit: Omit<Habit, 'id' | 'currentStreak' | 'completionHistory'>) => void;
  toggleHabit: (habitId: number) => void;
  deleteHabit: (habitId: number) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// FIX: Explicitly type `initialData` to satisfy the `Habit` interface.
// The `frequency` property was being inferred as `string` instead of `'daily' | 'weekly' | 'monthly'`.
// Initial data for new users
const initialData: { goals: Goal[]; habits: Habit[] } = {
    goals: [
      { id: 1, title: 'Correr uma maratona em 6 meses', description: 'Treinar consistentemente para completar uma maratona de 42km.', dueDate: '2026-03-30', category: 'Saúde', progress: 25 },
      { id: 2, title: 'Aprender React com TypeScript', description: 'Completar um curso online e construir 3 projetos.', dueDate: '2025-12-15', category: 'Carreira', progress: 60 },
      { id: 3, title: 'Ler 12 livros no ano', description: 'Ler um livro por mês sobre diferentes tópicos.', dueDate: '2025-12-31', category: 'Pessoal', progress: 100, completionDate: '2025-11-20' },
    ],
    habits: [
      { id: 1, title: 'Correr 3x por semana', frequency: 'weekly', completionHistory: [], currentStreak: 0 },
      { id: 2, title: 'Fazer alongamento diário', frequency: 'daily', completionHistory: [getTodayDateString()], currentStreak: 1 },
    ],
};


export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<string | null>(() => {
    try {
        const session = localStorage.getItem('goal_app_session');
        return session ? JSON.parse(session).currentUser : null;
    } catch {
        return null;
    }
  });

  const [goals, setGoals] = useState<Goal[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);

  useEffect(() => {
    if (currentUser) {
        // Load user data from localStorage
        const dataStr = localStorage.getItem(`goal_app_data_${currentUser}`);
        if (dataStr) {
            const data = JSON.parse(dataStr);
            setGoals(data.goals || []);
            setHabits(data.habits || []);
        } else {
            // First time login for this user, set initial data
            setGoals(initialData.goals);
            setHabits(initialData.habits);
        }
        // Save current session
        localStorage.setItem('goal_app_session', JSON.stringify({ currentUser }));
    } else {
        // Clear data and session on logout
        setGoals([]);
        setHabits([]);
        localStorage.removeItem('goal_app_session');
    }
  }, [currentUser]);

  // Save data to localStorage whenever it changes
  useEffect(() => {
    if (currentUser) {
        localStorage.setItem(`goal_app_data_${currentUser}`, JSON.stringify({ goals, habits }));
    }
  }, [goals, habits, currentUser]);

  const login = (username: string, pass: string): boolean => {
    const users = JSON.parse(localStorage.getItem('goal_app_users') || '{}');
    if (users[username] && users[username].password === pass) { // simple pass check for demo
      setCurrentUser(username);
      return true;
    }
    return false;
  };

  const register = (username: string, pass: string): boolean => {
    const users = JSON.parse(localStorage.getItem('goal_app_users') || '{}');
    if (users[username]) {
      return false; // User already exists
    }
    users[username] = { password: pass }; // Storing plain text pass for demo purposes
    localStorage.setItem('goal_app_users', JSON.stringify(users));
    setCurrentUser(username);
    return true;
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const addGoal = useCallback((goal: Omit<Goal, 'id'>) => {
    setGoals(prevGoals => [
      ...prevGoals,
      { ...goal, id: Date.now() }
    ]);
  }, []);

  const updateGoal = useCallback((updatedGoal: Goal) => {
    setGoals(prevGoals =>
      prevGoals.map(goal => {
        if (goal.id !== updatedGoal.id) return goal;

        const wasCompleted = goal.progress === 100;
        const isNowCompleted = updatedGoal.progress === 100;

        if (!wasCompleted && isNowCompleted) {
          // Just completed! Set completion date.
          return { ...updatedGoal, completionDate: getTodayDateString() };
        } else if (wasCompleted && !isNowCompleted) {
          // No longer completed, remove completion date.
          const goalWithoutCompletionDate = { ...updatedGoal };
          delete goalWithoutCompletionDate.completionDate;
          return goalWithoutCompletionDate;
        }

        // No change in completion status, just update
        return updatedGoal;
      })
    );
  }, []);

  const deleteGoal = useCallback((goalId: number) => {
    setGoals(prevGoals => prevGoals.filter(goal => goal.id !== goalId));
  }, []);

  const addHabit = useCallback((habit: Omit<Habit, 'id' | 'currentStreak' | 'completionHistory'>) => {
    setHabits(prevHabits => [
      ...prevHabits,
      { ...habit, id: Date.now(), currentStreak: 0, completionHistory: [] }
    ]);
  }, []);

  const toggleHabit = useCallback((habitId: number) => {
    const todayStr = getTodayDateString();
    setHabits(prevHabits =>
      prevHabits.map(habit => {
        if (habit.id !== habitId) return habit;
        
        const isCompletedToday = habit.completionHistory.includes(todayStr);
        const newHistory = isCompletedToday
            ? habit.completionHistory.filter(date => date !== todayStr)
            : [...habit.completionHistory, todayStr];
        
        const newStreak = calculateStreak(newHistory);
        return { ...habit, completionHistory: newHistory, currentStreak: newStreak };
      })
    );
  }, []);
  
  const deleteHabit = useCallback((habitId: number) => {
    setHabits(prevHabits => prevHabits.filter(habit => habit.id !== habitId));
  }, []);

  const value: AuthContextType = {
    currentUser,
    login,
    register,
    logout,
    goals,
    habits,
    addGoal,
    updateGoal,
    deleteGoal,
    addHabit,
    toggleHabit,
    deleteHabit
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};