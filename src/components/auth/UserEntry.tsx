import React, { useState } from 'react';
import { Music } from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { AdminLogin } from './AdminLogin';
import { validateUserName } from '../../utils/validation';

interface UserEntryProps {
  onUserSet: (user: { id: string; name: string; isAdmin?: boolean }) => void;
}

export const UserEntry: React.FC<UserEntryProps> = ({ onUserSet }) => {
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const nameError = validateUserName(name);
    if (nameError) {
      setError(nameError);
      return;
    }

    setLoading(true);
    
    // Simulate API call delay
    setTimeout(() => {
      const userId = `user_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
      onUserSet({ id: userId, name: name.trim(), isAdmin: false });
      setLoading(false);
    }, 500);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-pink-600 to-orange-500 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full mb-4">
            <Music className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            Música de Vacaciones
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Propón y vota por las canciones de tu familia
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Input
            label="Tu nombre"
            placeholder="Ingresa tu nombre"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError('');
            }}
            error={error}
            maxLength={30}
          />

          <Button
            type="submit"
            className="w-full"
            size="lg"
            disabled={loading}
          >
            {loading ? 'Entrando...' : 'Empezar a Votar'}
          </Button>
        </form>

        <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
          <div className="flex justify-center">
            <AdminLogin onAdminLogin={onUserSet} />
          </div>
        </div>

        <div className="mt-8 text-center">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            🎵 Sin registro • 100% gratuito • Solo para tu grupo
          </p>
        </div>
      </div>
    </div>
  );
};