import React, { useMemo } from 'react';

interface HabitHeatmapProps {
  completionHistory: string[];
}

export const HabitHeatmap: React.FC<HabitHeatmapProps> = ({ completionHistory }) => {
  const dates = useMemo(() => new Set(completionHistory), [completionHistory]);

  const today = new Date();
  today.setHours(12, 0, 0, 0);

  const days = useMemo(() => {
    const dayArray = [];
    for (let i = 89; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      dayArray.push(date);
    }
    return dayArray;
  }, []);

  const dayOfWeekOffset = (days[0].getDay() + 6) % 7; // Monday is 0

  return (
    <div className="p-4 rounded-xl shadow-light-concave dark:shadow-dark-concave">
        <h4 className="text-md font-bold mb-3 text-text-light-primary dark:text-text-dark-primary">Histórico de Conclusão (Últimos 90 dias)</h4>
        <div className="grid grid-cols-7 gap-1.5">
        {Array.from({ length: dayOfWeekOffset }).map((_, index) => (
          <div key={`empty-${index}`} />
        ))}
        {days.map(day => {
            const dateString = day.toISOString().split('T')[0];
            const isCompleted = dates.has(dateString);
            const isToday = dateString === today.toISOString().split('T')[0];
            
            const shadowClass = isCompleted ? 'shadow-light-convex dark:shadow-dark-convex bg-secondary' : 'shadow-light-concave dark:shadow-dark-concave';
            const ringColor = isToday ? 'ring-2 ring-primary' : '';

            return (
                <div key={dateString} className="w-full aspect-square flex items-center justify-center group relative">
                    <div className={`w-full h-full rounded-sm transition-all duration-200 ${shadowClass} ${ringColor}`}></div>
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-dark text-light text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                        {day.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })} - {isCompleted ? 'Completo' : 'Incompleto'}
                    </div>
                </div>
            )
        })}
        </div>
    </div>
  );
};