import React, { useState } from 'react';
import { Plus, Youtube, Music2 } from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Modal } from '../ui/Modal';
import { validateSongTitle, validateArtist, validateLink } from '../../utils/validation';
import toast from 'react-hot-toast';

interface SongProposalProps {
  onSongAdd: (song: {
    title: string;
    artist?: string;
    link?: string;
    proposed_by: string;
  }) => Promise<{ error: string | null }>;
  userName: string;
}

export const SongProposal: React.FC<SongProposalProps> = ({ onSongAdd, userName }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [link, setLink] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const resetForm = () => {
    setTitle('');
    setArtist('');
    setLink('');
    setErrors({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate form
    const newErrors: Record<string, string> = {};
    
    const titleError = validateSongTitle(title);
    if (titleError) newErrors.title = titleError;

    const artistError = validateArtist(artist);
    if (artistError) newErrors.artist = artistError;

    const linkError = validateLink(link);
    if (linkError) newErrors.link = linkError;

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);

    try {
      const { error } = await onSongAdd({
        title: title.trim(),
        artist: artist.trim() || undefined,
        link: link.trim() || undefined,
        proposed_by: userName,
      });

      if (error) {
        toast.error(error);
      } else {
        toast.success('¡Canción agregada exitosamente!');
        resetForm();
        setIsOpen(false);
      }
    } catch (error) {
      toast.error('Error al agregar la canción');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button
        onClick={() => setIsOpen(true)}
        className="w-full sm:w-auto"
        size="lg"
      >
        <Plus className="w-5 h-5 mr-2" />
        Proponer Canción
      </Button>

      <Modal
        isOpen={isOpen}
        onClose={() => {
          setIsOpen(false);
          resetForm();
        }}
        title="Proponer Nueva Canción"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Título de la canción *"
            placeholder="Ej: Verano Eterno"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (errors.title) setErrors(prev => ({ ...prev, title: '' }));
            }}
            error={errors.title}
            maxLength={100}
          />

          <Input
            label="Artista (opcional)"
            placeholder="Ej: Los Veranos"
            value={artist}
            onChange={(e) => {
              setArtist(e.target.value);
              if (errors.artist) setErrors(prev => ({ ...prev, artist: '' }));
            }}
            error={errors.artist}
            maxLength={50}
          />

          <div className="space-y-1">
            <Input
              label="Enlace (opcional)"
              placeholder="https://youtube.com/... o https://spotify.com/..."
              value={link}
              onChange={(e) => {
                setLink(e.target.value);
                if (errors.link) setErrors(prev => ({ ...prev, link: '' }));
              }}
              error={errors.link}
            />
            <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
              <div className="flex items-center gap-1">
                <Youtube className="w-3 h-3" />
                YouTube
              </div>
              <div className="flex items-center gap-1">
                <Music2 className="w-3 h-3" />
                Spotify
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setIsOpen(false);
                resetForm();
              }}
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="flex-1"
            >
              {loading ? 'Agregando...' : 'Agregar Canción'}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
};