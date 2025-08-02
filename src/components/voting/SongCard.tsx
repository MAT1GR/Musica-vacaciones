import React, { useState } from 'react';
import { Heart, ExternalLink, Music, User, Trash2 } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import type { Song } from '../../types';
import toast from 'react-hot-toast';

interface SongCardProps {
  song: Song;
  currentUserId: string;
  onVote: (songId: string) => Promise<{ error: string | null }>;
  onDelete?: (songId: string) => Promise<{ error: string | null }>;
  canVote: boolean;
  rank: number;
}

export const SongCard: React.FC<SongCardProps> = ({ song, currentUserId, onVote, onDelete, canVote, rank }) => {
  const [voting, setVoting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleVote = async () => {
    if (!canVote) return;

    setVoting(true);
    try {
      const { error } = await onVote(song.id);
      if (error) {
        toast.error(error);
      } else {
        toast.success('¡Voto registrado!');
      }
    } catch (error) {
      toast.error('Error al votar');
    } finally {
      setVoting(false);
    }
  };

  const handleDelete = async () => {
    if (!onDelete) return;

    if (!confirm(`¿Estás seguro de que quieres eliminar "${song.title}"?`)) {
      return;
    }

    setDeleting(true);
    try {
      const { error } = await onDelete(song.id);
      if (error) {
        toast.error(error);
      } else {
        toast.success('Canción eliminada');
      }
    } catch (error) {
      toast.error('Error al eliminar la canción');
    } finally {
      setDeleting(false);
    }
  };

  // Check if current user proposed this song
  const isOwnSong = song.proposed_by === currentUserId || 
                   (typeof currentUserId === 'string' && currentUserId.includes('user_') && 
                    song.proposed_by === currentUserId.split('_').slice(2).join('_'));

  const canActuallyVote = canVote && !isOwnSong;

  const getRankStyle = (rank: number) => {
    switch (rank) {
      case 1:
        return 'bg-gradient-to-r from-yellow-400 to-yellow-600 text-white';
      case 2:
        return 'bg-gradient-to-r from-gray-300 to-gray-500 text-white';
      case 3:
        return 'bg-gradient-to-r from-amber-600 to-amber-800 text-white';
      default:
        return 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400';
    }
  };

  return (
    <Card hover className="p-6">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${getRankStyle(rank)}`}>
              {rank}
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 truncate">
              {song.title}
            </h3>
          </div>
          
          {song.artist && (
            <div className="flex items-center gap-1 text-gray-600 dark:text-gray-400 mb-2">
              <Music className="w-4 h-4" />
              <span className="text-sm">{song.artist}</span>
            </div>
          )}
          
          <div className="flex items-center gap-1 text-gray-500 dark:text-gray-500 text-sm">
            <User className="w-3 h-3" />
            <span>Propuesta por {song.proposed_by}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 ml-4">
          {song.link && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => window.open(song.link, '_blank')}
              className="p-2"
            >
              <ExternalLink className="w-4 h-4" />
            </Button>
          )}
          {onDelete && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDelete}
              disabled={deleting}
              className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
          <Heart className="w-4 h-4" />
          <span className="font-medium">{song.votes} votos</span>
        </div>

        <Button
          onClick={handleVote}
          disabled={!canActuallyVote || voting}
          variant={canActuallyVote ? 'primary' : 'outline'}
          size="sm"
          className="min-w-[80px]"
        >
          {voting ? '...' : 
           isOwnSong ? 'Tu canción' : 
           canActuallyVote ? 'Votar' : 'Votado'}
        </Button>
      </div>
    </Card>
  );
};