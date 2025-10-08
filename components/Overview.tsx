import React, { useMemo, useState, useEffect } from 'react';
import { Goal, Habit } from '../types';
import { ChartPieIcon } from './icons/ChartPieIcon';
import { FireIcon } from './icons/FireIcon';

interface OverviewProps {
  goals: Goal[];
  habits: Habit[];
}

const StatsCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode; }> = ({ title, value, icon }) => (
  <div className="bg-light dark:bg-dark rounded-xl shadow-light-convex dark:shadow-dark-convex p-6 flex items-center space-x-4">
    <div className={`rounded-full p-3 shadow-light-concave dark:shadow-dark-concave`}>
      {icon}
    </div>
    <div>
      <p className="text-sm text-text-light-secondary dark:text-text-dark-secondary">{title}</p>
      <p className="text-2xl font-bold text-text-light-primary dark:text-text-dark-primary">{value}</p>
    </div>
  </div>
);

const DonutChart: React.FC<{ data: { label: string, value: number, color: string }[] }> = ({ data }) => {
    const total = data.reduce((sum, item) => sum + item.value, 0);
    const [isAnimated, setIsAnimated] = useState(false);
    const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);

    useEffect(() => {
      const timer = setTimeout(() => setIsAnimated(true), 100);
      return () => clearTimeout(timer);
    }, []);

    if (total === 0) return <div className="flex items-center justify-center h-48 w-48 text-sm text-text-light-secondary dark:text-text-dark-secondary">Sem dados de metas.</div>;

    const radius = 40;
    const circumference = 2 * Math.PI * radius;
    let cumulativePercent = 0;

    return (
        <div className="flex flex-col md:flex-row items-center justify-center md:justify-start space-y-6 md:space-y-0 md:space-x-8">
            <div className="relative w-48 h-48 flex-shrink-0">
                <svg viewBox="0 0 100 100" className="transform -rotate-90">
                    <defs>
                        <filter id="dropshadow" x="-20%" y="-20%" width="140%" height="140%">
                            <feGaussianBlur in="SourceAlpha" stdDeviation="2"/>
                            <feOffset dx="1" dy="2" result="offsetblur"/>
                            <feComponentTransfer>
                                <feFuncA type="linear" slope="0.5"/>
                            </feComponentTransfer>
                            <feMerge> 
                                <feMergeNode/>
                                <feMergeNode in="SourceGraphic"/> 
                            </feMerge>
                        </filter>
                         {data.map((item, index) => (
                            <linearGradient key={`grad-${index}`} id={`grad-${index}`} x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor={item.color} stopOpacity="1" />
                                <stop offset="100%" stopColor={item.color} stopOpacity="0.7" />
                            </linearGradient>
                        ))}
                    </defs>
                    
                    <circle cx="50" cy="50" r={radius} className="stroke-current text-gray-200/50 dark:text-gray-700/50" fill="transparent" strokeWidth="15" />

                    <g filter="url(#dropshadow)">
                    {data.map((item) => {
                        const percent = item.value / total;
                        const strokeDashoffset = -cumulativePercent * circumference;
                        cumulativePercent += percent;
                        
                        const isHovered = hoveredLabel === item.label;
                        const scale = isHovered ? 'scale(1.05)' : 'scale(1)';
                        const opacity = hoveredLabel && !isHovered ? 0.5 : 1;
                        
                        return (
                          <g 
                            key={item.label}
                            style={{ 
                                transformOrigin: '50% 50%', 
                                transform: scale,
                                transition: 'transform 0.2s ease-out, opacity 0.2s ease-out',
                                opacity: opacity,
                             }}
                            onMouseEnter={() => setHoveredLabel(item.label)}
                            onMouseLeave={() => setHoveredLabel(null)}
                          >
                            <circle
                                cx="50"
                                cy="50"
                                r={radius}
                                fill="transparent"
                                stroke={item.color}
                                strokeWidth="15"
                                strokeDasharray={`${percent * circumference} ${circumference}`}
                                strokeLinecap="round"
                                style={{
                                    transition: 'stroke-dashoffset 1.5s cubic-bezier(0.4, 0, 0.2, 1)',
                                    strokeDashoffset: isAnimated ? strokeDashoffset : circumference,
                                }}
                            >
                              <title>{`${item.label}: ${item.value} (${Math.round(percent * 100)}%)`}</title>
                            </circle>
                          </g>
                        );
                    })}
                    </g>
                </svg>
                 <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-3xl font-bold text-text-light-primary dark:text-text-dark-primary">{total}</span>
                    <span className="text-sm text-text-light-secondary dark:text-text-dark-secondary">Metas</span>
                </div>
            </div>
            <div className="space-y-3">
                {data.map(item => {
                     const percent = total > 0 ? Math.round((item.value / total) * 100) : 0;
                     const isHovered = hoveredLabel === item.label;
                     const opacity = hoveredLabel && !isHovered ? 0.5 : 1;
                     return (
                        <div 
                            key={item.label} 
                            className="flex items-center space-x-3 text-sm cursor-pointer"
                            style={{ transition: 'opacity 0.2s ease-out', opacity: opacity }}
                            onMouseEnter={() => setHoveredLabel(item.label)}
                            onMouseLeave={() => setHoveredLabel(null)}
                        >
                            <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }}></span>
                            <span className="flex-1 font-medium text-text-light-secondary dark:text-text-dark-secondary">{item.label}</span>
                            <span className="w-16 text-right font-bold text-text-light-primary dark:text-text-dark-primary">
                               {item.value} ({percent}%)
                            </span>
                        </div>
                     )
                })}
            </div>
        </div>
    );
};


export const Overview: React.FC<OverviewProps> = ({ goals, habits }) => {
    const today = new Date();
    today.setHours(0,0,0,0);

    const { completed, overdue, inProgress } = useMemo(() => {
        const completedGoals = goals.filter(g => g.progress === 100);
        const activeGoals = goals.filter(g => g.progress < 100);
        
        const overdueGoals = activeGoals.filter(g => new Date(g.dueDate) < today);
        const inProgressGoals = activeGoals.filter(g => new Date(g.dueDate) >= today);

        return { 
            completed: completedGoals.length, 
            overdue: overdueGoals.length, 
            inProgress: inProgressGoals.length
        };
    }, [goals, today]);

    const stats = {
        completed: completed,
        overdue: overdue,
        active: overdue + inProgress,
    };

    const topStreaks = useMemo(() => {
        return [...habits]
            .filter(h => h.currentStreak > 0)
            .sort((a, b) => b.currentStreak - a.currentStreak)
            .slice(0, 3);
    }, [habits]);

    const pieData = [
        { label: 'Em Andamento', value: inProgress, color: '#6D55F0' },
        { label: 'Concluídas', value: completed, color: '#10b981' },
        { label: 'Vencidas', value: overdue, color: '#ef4444' },
    ].filter(item => item.value > 0);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatsCard title="Metas Ativas" value={stats.active} icon={<ChartPieIcon className="w-6 h-6 text-primary" />} />
        <StatsCard title="Metas Concluídas" value={stats.completed} icon={<ChartPieIcon className="w-6 h-6 text-secondary" />} />
        <StatsCard title="Maior Sequência" value={`${topStreaks[0]?.currentStreak || 0} dias`} icon={<FireIcon className="w-6 h-6" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        <div className="lg:col-span-3 bg-light dark:bg-dark rounded-xl shadow-light-convex dark:shadow-dark-convex p-6">
            <h3 className="text-xl font-bold mb-4 text-text-light-primary dark:text-text-dark-primary">Status das Metas</h3>
            <DonutChart data={pieData} />
        </div>
        <div className="lg:col-span-2 bg-light dark:bg-dark rounded-xl shadow-light-convex dark:shadow-dark-convex p-6">
            <h3 className="text-xl font-bold mb-4 text-text-light-primary dark:text-text-dark-primary">Top Sequências</h3>
            {topStreaks.length > 0 ? (
                <div className="space-y-4">
                    {topStreaks.map((habit, index) => (
                        <div key={habit.id} className="flex items-center justify-between p-3 rounded-lg shadow-light-concave dark:shadow-dark-concave">
                            <p className="font-medium text-sm text-text-light-primary dark:text-text-dark-primary">{index + 1}. {habit.title}</p>
                            <div className="flex items-center gap-2 font-bold text-amber-500">
                                <FireIcon className="w-5 h-5" />
                                <span>{habit.currentStreak} dias</span>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <p className="text-text-light-secondary dark:text-text-dark-secondary text-center py-8">Comece um hábito para ver sua sequência aqui!</p>
            )}
        </div>
      </div>
    </div>
  );
};