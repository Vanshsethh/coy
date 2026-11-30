export interface Profile {
  id: string;
  name: string;
  age: number;
  photoUrl: string;
  bio: string;
  city: string;
  college: string | null;
  interests: string[];
  occupation: string | null;
}

export type SwipeDirection = 'LIKE' | 'PASS';

export interface MatchItem {
  id: string;
  matchedAt: string;
  profile: Profile;
}

export interface SwipeResult {
  swipe: {
    profileId: string;
    direction: SwipeDirection;
  };
  matched: boolean;
  match?: {
    id: string;
    profile: {
      id: string;
      name: string;
      photoUrl: string;
    };
  };
}

export interface FeedResponse {
  profiles: Profile[];
  pagination: {
    nextCursor: string | null;
    hasMore: boolean;
  };
}

export interface DiscoverStats {
  remainingProfiles: number;
  swipedProfiles: number;
  mutualMatches: number;
}

export interface CreateProfileInput {
  name: string;
  age: number;
  photoUrl?: string;
  bio: string;
  city: string;
  college?: string;
  occupation?: string;
  interests: string[];
  likesDemoUser?: boolean;
}

export interface ChatMessage {
  id: string;
  matchId: string;
  senderId: string;
  text: string;
  createdAt: string;
}

