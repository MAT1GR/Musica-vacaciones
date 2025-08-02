import React, { useState, useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import { UserEntry } from './components/auth/UserEntry';
import { Header } from './components/layout/Header';
import { SongProposal } from './components/proposal/SongProposal';
import { SongList } from './components/voting/SongList';
import { useSongs } from './hooks/useSupabase';
import { useTheme } from './hooks/useTheme';
import { getStoredUser, setStoredUser } from './utils/localStorage';
import type { User } from './types';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const { theme, toggleTheme } = useTheme();
  const { songs, userVotedSongIds, loading, addSong, voteSong, deleteSong } = useSongs('default-room', user?.id);

  useEffect(() => {
    const storedUser = getStoredUser();
    if (storedUser) {
      setUser(storedUser);
    }
  }, []);

  const handleUserSet = (newUser: User) => {
    setUser(newUser);
    setStoredUser(newUser);
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('music-voting-user');
  };

  if (!user) {
    return <UserEntry onUserSet={handleUserSet} />;
  }

  const totalVotes = songs.reduce((sum, song) => sum + song.votes, 0);
  const isAdmin = user.isAdmin === true;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      <Header
        userName={user.name}
        isAdmin={isAdmin}
        theme={theme}
        onThemeToggle={toggleTheme}
        onAdminLogin={handleUserSet}
        onLogout={handleLogout}
        totalSongs={songs.length}
        totalVotes={totalVotes}
      />

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="space-y-8">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                Ranking de Canciones
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                Vota por tus canciones favoritas para las vacaciones
              </p>
            </div>
            
            <SongProposal onSongAdd={addSong} userName={user.name} />
          </div>

          <SongList
            songs={songs}
            currentUserId={user.name}
            userVotedSongIds={userVotedSongIds}
            onVote={(songId) => voteSong(songId, user.id)}
            onDelete={isAdmin ? deleteSong : undefined}
            loading={loading}
          />
        </div>
      </main>

      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3000,
          style: {
            background: theme === 'dark' ? '#374151' : '#ffffff',
            color: theme === 'dark' ? '#f3f4f6' : '#1f2937',
            border: theme === 'dark' ? '1px solid #4b5563' : '1px solid #e5e7eb',
          },
        }}
      />
    </div>
  );
}

export default App;