import { Router } from 'express';
import type { DbPool } from '../../config/database.js';
import { validateRequest } from '../../middleware/validateRequest.js';
import { asyncHandler } from '../../shared/utils/asyncHandler.js';
import { MatchRepository } from '../matches/match.repository.js';
import { ProfileRepository } from '../profiles/profile.repository.js';
import { SwipeRepository } from '../swipes/swipe.repository.js';
import { DiscoverController } from './discover.controller.js';
import { DiscoverService } from './discover.service.js';
import {
  createMessageBodySchema,
  createProfileBodySchema,
  feedQuerySchema,
  matchIdParamSchema,
  swipeBodySchema,
} from './discover.validation.js';

export function createDiscoverRouter(db: DbPool): Router {
  const profileRepo = new ProfileRepository(db);
  const swipeRepo = new SwipeRepository(db);
  const matchRepo = new MatchRepository(db);
  const discoverService = new DiscoverService(db, profileRepo, swipeRepo, matchRepo);
  const controller = new DiscoverController(discoverService);

  const router = Router();

  router.get(
    '/feed',
    validateRequest({ query: feedQuerySchema }),
    asyncHandler(controller.getFeed)
  );

  router.post(
    '/swipe',
    validateRequest({ body: swipeBodySchema }),
    asyncHandler(controller.postSwipe)
  );

  router.get('/matches', asyncHandler(controller.getMatches));
  router.get(
    '/matches/:matchId/messages',
    validateRequest({ params: matchIdParamSchema }),
    asyncHandler(controller.getMatchMessages)
  );
  router.post(
    '/matches/:matchId/messages',
    validateRequest({ params: matchIdParamSchema, body: createMessageBodySchema }),
    asyncHandler(controller.sendMatchMessage)
  );
  router.post(
    '/profiles',
    validateRequest({ body: createProfileBodySchema }),
    asyncHandler(controller.createProfile)
  );
  router.get('/stats', asyncHandler(controller.getStats));
  router.post('/reset', asyncHandler(controller.resetDemo));

  return router;
}

