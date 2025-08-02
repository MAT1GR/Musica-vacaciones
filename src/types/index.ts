export interface User {
  id: string;
  name: string;
  isAdmin?: boolean;
  created_at?: string;
}

export interface Song {
  id: string;
  title: string;
  artist?: string;
  link?: string;
  proposed_by: string;
  votes: number;
  created_at: string;
}

export interface UserVote {
  id: string;
  song_id: string;
  user_id: string;
  created_at: string;
}

export interface Room {
  id: string;
  name: string;
  code: string;
  created_at: string;
}