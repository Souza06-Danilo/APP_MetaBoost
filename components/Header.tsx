import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { LogoutIcon } from './icons/LogoutIcon';
import { TrophyIcon } from './icons/TrophyIcon';

interface HeaderProps {
  onOpenAchievements: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenAchievements }) => {
  const { currentUser, logout } = useAuth();

  return (
    <header className="bg-light dark:bg-dark shadow-md sticky top-0 z-10">
      <div className="container mx-auto px-4 md:px-8 py-4 flex justify-between items-center">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
            MetaBoost
          </h1>
          <p className="text-text-light-secondary dark:text-text-dark-secondary">
            {currentUser ? `Bem-vindo(a), ${currentUser}!` : 'Seu assistente pessoal para o sucesso'}
          </p>
        </div>
        {currentUser && (
          <div className="flex items-center gap-4">
            <button
              onClick={onOpenAchievements}
              className="p-3 rounded-full transition-all duration-200 shadow-light-convex dark:shadow-dark-convex active:shadow-light-concave active:dark:shadow-dark-concave text-amber-400 hover:text-amber-500"
              aria-label="Ver Conquistas"
            >
              <TrophyIcon className="w-6 h-6" />
            </button>
            <button
              onClick={logout}
              className="flex items-center gap-2 text-text-light-secondary dark:text-text-dark-secondary hover:text-primary transition-colors duration-300 font-medium py-2 px-3 rounded-lg shadow-light-convex dark:shadow-dark-convex active:shadow-light-concave active:dark:shadow-dark-concave"
              aria-label="Sair"
            >
              <LogoutIcon className="w-5 h-5" />
              <span className="hidden sm:inline">Sair</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
};