import { Router } from 'express';
import type { DbPool } from '../../config/database.js';
import { asyncHandler } from '../../shared/utils/asyncHandler.js';
import { sendSuccess } from '../../shared/utils/response.js';

export function createHealthRouter(db: DbPool): Router {
  const router = Router();

  router.get(
    '/',
    asyncHandler(async (_req, res) => {
      await db.query('SELECT 1');
      sendSuccess(res, { status: 'healthy' });
    })
  );

  return router;
}
