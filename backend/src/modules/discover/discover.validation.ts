import { z } from 'zod';
import { DEFAULT_FEED_LIMIT, MAX_FEED_LIMIT } from '../../shared/constants/app.constants.js';

export const feedQuerySchema = z.object({
  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(MAX_FEED_LIMIT)
    .default(DEFAULT_FEED_LIMIT),
  cursor: z.string().trim().min(1).optional(),
});

export const swipeBodySchema = z.object({
  profileId: z.string().trim().min(1, 'profileId is required'),
  direction: z.enum(['LIKE', 'PASS']),
});

export const createProfileBodySchema = z.object({
  name: z.string().trim().min(2).max(50),
  age: z.coerce.number().int().min(18).max(99),
  photoUrl: z.string().trim().url().optional().or(z.literal('')),
  bio: z.string().trim().min(5).max(300),
  city: z.string().trim().min(2).max(60),
  college: z.string().trim().max(80).optional().or(z.literal('')),
  occupation: z.string().trim().max(80).optional().or(z.literal('')),
  interests: z.array(z.string().trim().min(1).max(30)).max(8).default([]),
  likesDemoUser: z.boolean().optional().default(false),
});

export const matchIdParamSchema = z.object({
  matchId: z.coerce.number().int().positive(),
});

export const createMessageBodySchema = z.object({
  text: z.string().trim().min(1, 'Message cannot be empty').max(500),
});

export type FeedQueryInput = z.infer<typeof feedQuerySchema>;
export type SwipeBodyInput = z.infer<typeof swipeBodySchema>;
export type CreateProfileBodyInput = z.infer<typeof createProfileBodySchema>;
export type CreateMessageBodyInput = z.infer<typeof createMessageBodySchema>;

