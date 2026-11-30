import type { PublicProfile } from '../profiles/profile.types.js';

export interface MatchRecord {
  id: string;
  userOneId: string;
  userTwoId: string;
  createdAt: Date;
}

export interface MatchWithProfile {
  id: string;
  matchedAt: string;
  profile: PublicProfile;
}

export interface MatchRow {
  id: number;
  user_one_id: string;
  user_two_id: string;
  created_at: Date;
}

export interface MatchJoinRow {
  match_id: number;
  matched_at: Date;
  id: string;
  name: string;
  age: number;
  photo_url: string;
  bio: string;
  city: string;
  college: string | null;
  interests: string[] | string;
  occupation: string | null;
}

export interface ChatMessage {
  id: string;
  matchId: string;
  senderId: string;
  text: string;
  createdAt: string;
}

export interface ChatMessageRow {
  id: number;
  match_id: number;
  sender_id: string;
  text: string;
  created_at: Date;
}

