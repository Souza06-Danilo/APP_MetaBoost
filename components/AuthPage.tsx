import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

export const AuthPage: React.FC = () => {
  const [isLoginView, setIsLoginView] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login, register } = useAuth();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (username.trim() === '' || password.trim() === '') {
        setError('Usuário e senha são obrigatórios.');
        return;
    }

    let success = false;
    if (isLoginView) {
      success = login(username, password);
      if (!success) setError('Usuário ou senha inválidos.');
    } else {
      success = register(username, password);
      if (!success) setError('Este nome de usuário já existe.');
    }
  };
  
  const inputClass = "mt-1 block w-full px-4 py-3 bg-light dark:bg-dark border-none rounded-lg shadow-light-concave dark:shadow-dark-concave focus:outline-none focus:ring-2 focus:ring-primary text-text-light-primary dark:text-text-dark-primary";

  return (
    <div className="min-h-screen bg-light dark:bg-dark flex flex-col justify-center items-center p-4">
      <div className="text-center mb-8">
        <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
          MetaBoost
        </h1>
        <p className="text-text-light-secondary dark:text-text-dark-secondary mt-2">Seu assistente pessoal para o sucesso</p>
      </div>

      <div className="w-full max-w-sm bg-light dark:bg-dark rounded-2xl shadow-light-convex dark:shadow-dark-convex p-8">
        <h2 className="text-2xl font-bold text-center text-text-light-primary dark:text-text-dark-primary mb-6">
          {isLoginView ? 'Acessar Conta' : 'Criar Conta'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="username" className="block text-sm font-medium text-text-light-secondary dark:text-text-dark-secondary">
              Usuário
            </label>
            <input
              type="text"
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className={inputClass}
              autoComplete="username"
            />
          </div>
          <div>
            <label htmlFor="password"className="block text-sm font-medium text-text-light-secondary dark:text-text-dark-secondary">
              Senha
            </label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
              autoComplete="current-password"
            />
          </div>
          {error && <p className="text-red-500 text-sm text-center">{error}</p>}
          <div>
            <button
              type="submit"
              className="w-full py-3 px-4 rounded-lg shadow-light-convex dark:shadow-dark-convex font-semibold text-white bg-primary active:shadow-light-concave active:dark:shadow-dark-concave transition-all duration-200"
            >
              {isLoginView ? 'Entrar' : 'Registrar'}
            </button>
          </div>
        </form>
        <div className="mt-6 text-center">
          <button
            onClick={() => {
              setIsLoginView(!isLoginView);
              setError('');
            }}
            className="text-sm text-primary hover:underline"
          >
            {isLoginView ? 'Não tem uma conta? Registre-se' : 'Já tem uma conta? Faça login'}
          </button>
        </div>
      </div>
    </div>
  );
};