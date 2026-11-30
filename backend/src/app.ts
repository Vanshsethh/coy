import cors from 'cors';
import express, { type Express } from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { corsOptions } from './config/cors.js';
import { getPool, type DbPool } from './config/database.js';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { notFoundHandler } from './middleware/notFoundHandler.js';
import { attachDemoUserContext } from './middleware/userContext.js';
import { createDiscoverRouter } from './modules/discover/discover.routes.js';
import { createHealthRouter } from './modules/health/health.routes.js';

export function createApp(db: DbPool = getPool()): Express {
  const app = express();

  // Render terminates TLS before forwarding requests to this service. Trust exactly
  // that proxy so rate limiting uses the real client address, not Render's address.
  if (env.NODE_ENV === 'production') {
    app.set('trust proxy', 1);
  }

  app.use(helmet());
  app.use(cors(corsOptions));
  app.use(express.json({ limit: '100kb' }));

  if (env.NODE_ENV !== 'test') {
    app.use(
      rateLimit({
        windowMs: 60 * 1000,
        limit: 200,
        standardHeaders: 'draft-7',
        legacyHeaders: false,
      })
    );
  }

  app.use(attachDemoUserContext);

  app.use('/api/v1/health', createHealthRouter(db));
  app.use('/api/v1/discover', createDiscoverRouter(db));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

