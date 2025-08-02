export const validateSongTitle = (title: string): string | null => {
  if (!title.trim()) {
    return 'El título de la canción es requerido';
  }
  if (title.length > 100) {
    return 'El título debe tener menos de 100 caracteres';
  }
  return null;
};

export const validateArtist = (artist: string): string | null => {
  if (artist && artist.length > 50) {
    return 'El nombre del artista debe tener menos de 50 caracteres';
  }
  return null;
};

export const validateLink = (link: string): string | null => {
  if (!link) return null;
  
  try {
    const url = new URL(link);
    const isYoutube = url.hostname.includes('youtube.com') || url.hostname.includes('youtu.be');
    const isSpotify = url.hostname.includes('spotify.com');
    
    if (!isYoutube && !isSpotify) {
      return 'Solo se permiten enlaces de YouTube o Spotify';
    }
    return null;
  } catch {
    return 'Por favor ingresa un enlace válido';
  }
};

export const validateUserName = (name: string): string | null => {
  if (!name.trim()) {
    return 'El nombre es requerido';
  }
  if (name.length > 30) {
    return 'El nombre debe tener menos de 30 caracteres';
  }
  return null;
};