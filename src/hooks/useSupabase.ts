import { useState, useEffect } from 'react';
import { createSupabaseClient, mockMode } from '../config/supabase';
import type { Song, User, UserVote } from '../types';

export const useSupabase = () => {
  const [client, setClient] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initSupabase = async () => {
      if (mockMode) {
        setLoading(false);
        return;
      }

      try {
        const supabase = await createSupabaseClient();
        setClient(supabase);
      } catch (error) {
        console.error('Failed to initialize Supabase:', error);
      } finally {
        setLoading(false);
      }
    };

    initSupabase();
  }, []);

  return { client, loading, mockMode };
};

export const useSongs = (roomId?: string, userId?: string) => {
  const [songs, setSongs] = useState<Song[]>([]);
  const [userVotedSongIds, setUserVotedSongIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const { client, mockMode } = useSupabase();

  const fetchSongs = async () => {
    if (mockMode || !roomId) {
      // Mock data for development
      const mockSongs: Song[] = [
        {
          id: '1',
          title: 'Verano Eterno',
          artist: 'Los Veranos',
          link: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
          proposed_by: 'Ana',
          votes: 5,
          created_at: new Date().toISOString(),
        },
        {
          id: '2',
          title: 'Playa y Sol',
          artist: 'Vacaciones Band',
          proposed_by: 'Carlos',
          votes: 3,
          created_at: new Date().toISOString(),
        },
      ];
      setSongs(mockSongs);
      setLoading(false);
      return;
    }

    if (!client) return;

    try {
      const { data, error } = await client
        .from('songs')
        .select('*')
        .eq('room_id', roomId)
        .order('votes', { ascending: false });

      if (error) throw error;
      setSongs(data || []);
    } catch (error) {
      console.error('Error fetching songs:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSongs();
  }, [client, roomId]);

  // Fetch user votes separately
  useEffect(() => {
    const fetchUserVotes = async () => {
      if (mockMode || !client || !userId || !roomId) return;

      try {
        const { data, error } = await client
          .from('user_votes')
          .select('song_id')
          .eq('user_id', userId);

        if (error) throw error;
        
        const votedSongIds = new Set(data?.map(vote => vote.song_id) || []);
        setUserVotedSongIds(votedSongIds);
      } catch (error) {
        console.error('Error fetching user votes:', error);
      }
    };

    fetchUserVotes();
  }, [client, roomId, userId, mockMode]);

  const addSong = async (songData: Omit<Song, 'id' | 'votes' | 'created_at'>) => {
    if (mockMode) {
      const newSong: Song = {
        ...songData,
        id: Date.now().toString(),
        votes: 0,
        created_at: new Date().toISOString(),
      };
      setSongs(prev => [...prev, newSong]);
      return { data: newSong, error: null };
    }

    if (!client) return { data: null, error: 'Cliente no disponible' };

    try {
      const { data, error } = await client
        .from('songs')
        .insert([{ ...songData, room_id: roomId }])
        .select()
        .single();

      if (error) throw error;
      
      fetchSongs(); // Refresh list
      return { data, error: null };
    } catch (error) {
      return { data: null, error: error.message };
    }
  };

  const voteSong = async (songId: string, userId: string) => {
    if (mockMode) {
      setSongs(prev => prev.map(song => 
        song.id === songId 
          ? { ...song, votes: song.votes + 1 }
          : song
      ));
      return { error: null };
    }

    if (!client) return { error: 'Cliente no disponible' };

    try {
      // Check if user already voted for this song
      const { data: existingVote } = await client
        .from('user_votes')
        .select('*')
        .eq('song_id', songId)
        .eq('user_id', userId)
        .maybeSingle();

      if (existingVote) {
        return { error: 'Ya votaste por esta canción' };
      }

      // Add vote
      const { error: voteError } = await client
        .from('user_votes')
        .insert([{ song_id: songId, user_id: userId }]);

      if (voteError) throw voteError;

      // Update song vote count
      const { error: updateError } = await client
        .rpc('increment_song_votes', { song_id: songId });

      if (updateError) throw updateError;

      // Update local state immediately
      setUserVotedSongIds(prev => new Set([...prev, songId]));
      
      fetchSongs(); // Refresh list
      return { error: null };
    } catch (error) {
      return { error: error.message };
    }
  };

  const deleteSong = async (songId: string) => {
    if (mockMode) {
      setSongs(prev => prev.filter(song => song.id !== songId));
      return { error: null };
    }

    if (!client) return { error: 'Cliente no disponible' };

    try {
      const { error } = await client
        .from('songs')
        .delete()
        .eq('id', songId);

      if (error) throw error;
      
      fetchSongs(); // Refresh list
      return { error: null };
    } catch (error) {
      return { error: error.message };
    }
  };
  return {
    songs,
    userVotedSongIds,
    loading,
    addSong,
    voteSong,
    deleteSong,
    refetch: fetchSongs,
  };
};