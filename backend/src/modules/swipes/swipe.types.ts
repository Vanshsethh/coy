export type SwipeDirection = 'LIKE' | 'PASS';

export interface SwipeRecord {
  id: number;
  swiperId: string;
  targetProfileId: string;
  direction: SwipeDirection;
  createdAt: Date;
}

export interface SwipeRow {
  id: number;
  swiper_id: string;
  target_profile_id: string;
  direction: SwipeDirection;
  created_at: Date;
}

