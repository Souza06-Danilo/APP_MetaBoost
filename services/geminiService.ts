import { GoogleGenAI, Type } from "@google/genai";
import { Goal, Habit } from '../types';

if (!process.env.API_KEY) {
  console.warn("API_KEY environment variable not set. Using a mock service.");
}

const ai = process.env.API_KEY ? new GoogleGenAI({ apiKey: process.env.API_KEY }) : null;

type SuggestedHabit = Omit<Habit, 'id' | 'currentStreak' | 'completionHistory'>;
export type SuggestedDailyGoal = {
  title: string;
  description: string;
};


const habitSchema = {
  type: Type.OBJECT,
  properties: {
    title: {
      type: Type.STRING,
      description: 'Um hábito curto e acionável. Ex: "Correr 3x por semana".',
    },
    frequency: {
      type: Type.STRING,
      enum: ['daily', 'weekly', 'monthly'],
      description: 'A frequência com que o hábito deve ser realizado.',
    },
  },
  required: ['title', 'frequency'],
};

// Mock function for when API key is not available
const getMockHabitSuggestions = (title: string): Promise<SuggestedHabit[]> => {
  console.log("Using mock Gemini service for habits.");
  return new Promise(resolve => {
    setTimeout(() => {
      const lowerTitle = title.toLowerCase();
      let suggestions: SuggestedHabit[] = [];
      if (lowerTitle.includes("correr") || lowerTitle.includes("maratona")) {
        suggestions = [
          { title: "Correr 3x por semana", frequency: "weekly" },
          { title: "Fazer alongamento diário", frequency: "daily" },
          { title: "Manter uma dieta balanceada", frequency: "daily" },
        ];
      } else if (lowerTitle.includes("aprender") || lowerTitle.includes("estudar")) {
        suggestions = [
          { title: "Estudar por 1 hora", frequency: "daily" },
          { title: "Revisar anotações", frequency: "weekly" },
          { title: "Praticar com um projeto pequeno", frequency: "weekly" },
        ];
      } else {
        suggestions = [
           { title: "Dividir a meta em pequenas tarefas", frequency: "daily" },
           { title: "Revisar o progresso semanalmente", frequency: "weekly" },
        ];
      }
      resolve(suggestions);
    }, 1000);
  });
};

const getMockDailyGoalSuggestions = (activeGoals: Goal[]): Promise<SuggestedDailyGoal[]> => {
    console.log("Using mock Gemini service for daily goals.");
    return new Promise(resolve => {
        setTimeout(() => {
            resolve([
                { title: "Revisar o plano de treino da maratona", description: "Verificar os treinos da semana e ajustar se necessário." },
                { title: "Assistir a um tutorial sobre React Hooks", description: "Dedicar 30 minutos para aprofundar o conhecimento em um tópico específico de React." },
                { title: "Organizar a mesa de trabalho", description: "Um ambiente limpo ajuda a manter o foco e a produtividade." },
            ]);
        }, 1000);
    });
}


export const suggestHabitsForGoal = async (
  title: string,
  description: string
): Promise<SuggestedHabit[]> => {
  if (!ai) {
    return getMockHabitSuggestions(title);
  }

  try {
    const prompt = `Baseado na seguinte meta, sugira 3 hábitos acionáveis para ajudar a alcançá-la.
    
    Meta: "${title}"
    Descrição: "${description}"

    Os hábitos devem ser claros, concisos e práticos. Retorne apenas o JSON.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            suggested_habits: {
              type: Type.ARRAY,
              description: 'Uma lista de 3 hábitos sugeridos.',
              items: habitSchema,
            },
          },
        },
      },
    });
    
    const jsonStr = response.text.trim();
    const result = JSON.parse(jsonStr);

    if (result.suggested_habits && Array.isArray(result.suggested_habits)) {
      return result.suggested_habits;
    }

    return [];
  } catch (error) {
    console.error("Error fetching habit suggestions from Gemini API:", error);
    return getMockHabitSuggestions(title);
  }
};

export const suggestDailyGoals = async(activeGoals: Goal[]): Promise<SuggestedDailyGoal[]> => {
    if (!ai) {
        return getMockDailyGoalSuggestions(activeGoals);
    }

    const goalContext = activeGoals.map(g => `- ${g.title}: ${g.description}`).join('\n');

    try {
        const prompt = `Com base nas seguintes metas ativas do usuário, sugira 3 tarefas diárias pequenas e acionáveis que podem ser concluídas hoje para ajudá-lo a progredir.
        
        Metas Ativas:
        ${goalContext}

        As sugestões devem ser tarefas concretas e motivadoras. Retorne apenas o JSON.`;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        suggested_tasks: {
                            type: Type.ARRAY,
                            description: 'Uma lista de 3 tarefas diárias sugeridas.',
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    title: { type: Type.STRING, description: 'O título da tarefa diária.' },
                                    description: { type: Type.STRING, description: 'Uma breve descrição da tarefa.' }
                                },
                                required: ['title', 'description']
                            }
                        }
                    }
                }
            }
        });

        const jsonStr = response.text.trim();
        const result = JSON.parse(jsonStr);

        if (result.suggested_tasks && Array.isArray(result.suggested_tasks)) {
            return result.suggested_tasks;
        }

        return [];

    } catch (error) {
        console.error("Error fetching daily suggestions from Gemini API:", error);
        return getMockDailyGoalSuggestions(activeGoals);
    }
};