import React from 'react';
import { SongCard } from './SongCard';
import type { Song } from '../../types';

interface SongListProps {
  songs: Song[];
  currentUserId: string;
  userVotedSongIds: Set<string>;
  onVote: (songId: string) => Promise<{ error: string | null }>;
  onDelete?: (songId: string) => Promise<{ error: string | null }>;
  loading?: boolean;
}

export const SongList: React.FC<SongListProps> = ({ songs, currentUserId, userVotedSongIds, onVote, onDelete, loading }) => {
  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-white dark:bg-gray-800 rounded-xl p-6 animate-pulse">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
                  <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-48"></div>
                </div>
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-32 mb-2"></div>
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-40"></div>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-16"></div>
              <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-20"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (songs.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-2xl">🎵</span>
        </div>
        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
          No hay canciones aún
        </h3>
        <p className="text-gray-600 dark:text-gray-400">
          ¡Sé el primero en proponer una canción para las vacaciones!
        </p>
      </div>
    );
  }

  // Sort by votes (descending) and then by creation date
  const sortedSongs = [...songs].sort((a, b) => {
    if (b.votes !== a.votes) {
      return b.votes - a.votes;
    }
    return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
  });

  return (
    <div className="space-y-4">
      {sortedSongs.map((song, index) => {
        const hasVoted = userVotedSongIds.has(song.id);
        
        return (
          <SongCard
            key={song.id}
            song={song}
            currentUserId={currentUserId}
            onVote={onVote}
            onDelete={onDelete}
            canVote={!hasVoted}
            rank={index + 1}
          />
        );
      })}
    </div>
  );
};