/*
  # Create music voting application schema

  1. New Tables
    - `songs`
      - `id` (uuid, primary key)
      - `title` (text, required)
      - `artist` (text, optional)
      - `link` (text, optional for YouTube/Spotify links)
      - `proposed_by` (text, required - user name)
      - `votes` (integer, default 0)
      - `room_id` (text, required for multi-room support)
      - `created_at` (timestamp)
    - `user_votes`
      - `id` (uuid, primary key)
      - `song_id` (uuid, foreign key to songs)
      - `user_id` (text, user identifier)
      - `created_at` (timestamp)
      - Unique constraint on (song_id, user_id) to prevent duplicate votes

  2. Security
    - Enable RLS on both tables
    - Add policies for public read/write access (suitable for family vacation app)

  3. Functions
    - `increment_song_votes` function to atomically update vote counts
*/

-- Create songs table
CREATE TABLE IF NOT EXISTS public.songs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  artist text,
  link text,
  proposed_by text NOT NULL,
  votes integer NOT NULL DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  room_id text NOT NULL DEFAULT 'default-room'
);

-- Create user_votes table
CREATE TABLE IF NOT EXISTS public.user_votes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  song_id uuid NOT NULL REFERENCES public.songs(id) ON DELETE CASCADE,
  user_id text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE (song_id, user_id)
);

-- Enable Row Level Security
ALTER TABLE public.songs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_votes ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (suitable for family vacation app)
CREATE POLICY "Allow public read access to songs"
  ON public.songs
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert access to songs"
  ON public.songs
  FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public update access to songs"
  ON public.songs
  FOR UPDATE
  TO public
  USING (true);

CREATE POLICY "Allow public read access to user_votes"
  ON public.user_votes
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert access to user_votes"
  ON public.user_votes
  FOR INSERT
  TO public
  WITH CHECK (true);

-- Create function to increment song votes atomically
CREATE OR REPLACE FUNCTION public.increment_song_votes(song_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE public.songs
  SET votes = votes + 1
  WHERE id = song_id;
END;
$$;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_songs_room_id ON public.songs(room_id);
CREATE INDEX IF NOT EXISTS idx_songs_votes ON public.songs(votes DESC);
CREATE INDEX IF NOT EXISTS idx_user_votes_song_id ON public.user_votes(song_id);
CREATE INDEX IF NOT EXISTS idx_user_votes_user_id ON public.user_votes(user_id);