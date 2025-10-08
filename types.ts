
export interface Goal {
  id: number;
  title: string;
  description: string;
  dueDate: string;
  category: string;
  progress: number; // 0-100
  completionDate?: string; // 'YYYY-MM-DD'
}

export interface Habit {
  id: number;
  title: string;
  frequency: 'daily' | 'weekly' | 'monthly';
  currentStreak: number;
  completionHistory: string[]; // dates in 'YYYY-MM-DD'
}