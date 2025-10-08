import React, { useState, useCallback } from 'react';
import { Goal } from '../types';
import { suggestDailyGoals, SuggestedDailyGoal } from '../services/geminiService';
import { SparklesIcon } from './icons/SparklesIcon';
import { PlusIcon } from './icons/PlusIcon';

interface DailySuggestionsProps {
    activeGoals: Goal[];
    onAddGoal: (goal: Omit<Goal, 'id'>) => void;
}

const getTodayDateString = () => {
    const today = new Date();
    const offset = today.getTimezoneOffset();
    const localToday = new Date(today.getTime() - (offset * 60 * 1000));
    return localToday.toISOString().split('T')[0];
}

export const DailySuggestions: React.FC<DailySuggestionsProps> = ({ activeGoals, onAddGoal }) => {
    const [suggestions, setSuggestions] = useState<SuggestedDailyGoal[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [addedGoals, setAddedGoals] = useState<string[]>([]);

    const handleGenerateSuggestions = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const result = await suggestDailyGoals(activeGoals);
            setSuggestions(result);
        } catch (err) {
            setError('Falha ao buscar sugestões. Tente novamente.');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    }, [activeGoals]);

    const handleAddSuggestionAsGoal = (suggestion: SuggestedDailyGoal) => {
        onAddGoal({
            ...suggestion,
            dueDate: getTodayDateString(),
            category: 'Tarefa Diária',
            progress: 0,
        });
        setAddedGoals(prev => [...prev, suggestion.title]);
    };

    return (
        <div className="space-y-6">
            <div className="text-center p-8 rounded-xl shadow-light-concave dark:shadow-dark-concave space-y-4">
                <SparklesIcon className="w-12 h-12 text-primary mx-auto" />
                <h2 className="text-2xl font-bold text-text-light-primary dark:text-text-dark-primary">Sugestões Diárias com IA</h2>
                <p className="text-text-light-secondary dark:text-text-dark-secondary max-w-2xl mx-auto">
                    Não sabe por onde começar hoje? Deixe nossa IA analisar suas metas principais e sugerir pequenas tarefas diárias para manter seu progresso constante.
                </p>
                <button
                    onClick={handleGenerateSuggestions}
                    disabled={isLoading}
                    className="flex items-center gap-2 bg-primary text-white font-bold py-3 px-6 rounded-lg transition-all duration-300 shadow-light-convex dark:shadow-dark-convex active:shadow-light-concave active:dark:shadow-dark-concave disabled:opacity-50"
                >
                    {isLoading ? 'Gerando...' : 'Gerar Sugestões para Hoje'}
                </button>
            </div>

            {error && <p className="text-center text-red-500">{error}</p>}

            {suggestions.length > 0 && (
                <div className="space-y-4">
                     <h3 className="text-xl font-bold text-text-light-primary dark:text-text-dark-primary">Suas tarefas sugeridas para hoje:</h3>
                    {suggestions.map((suggestion, index) => {
                        const isAdded = addedGoals.includes(suggestion.title);
                        return (
                            <div key={index} className="bg-light dark:bg-dark rounded-xl shadow-light-convex dark:shadow-dark-convex p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                                <div className="flex-1">
                                    <h4 className="font-bold text-text-light-primary dark:text-text-dark-primary">{suggestion.title}</h4>
                                    <p className="text-sm text-text-light-secondary dark:text-text-dark-secondary">{suggestion.description}</p>
                                </div>
                                <button
                                    onClick={() => handleAddSuggestionAsGoal(suggestion)}
                                    disabled={isAdded}
                                    className="flex-shrink-0 flex items-center gap-2 text-sm text-primary font-semibold disabled:text-gray-400 disabled:cursor-not-allowed hover:underline"
                                >
                                    {isAdded ? 'Adicionado' : <><PlusIcon className="w-4 h-4" /> Adicionar como Meta</>}
                                </button>
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
    );
};