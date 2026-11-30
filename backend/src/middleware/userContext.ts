import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env.js';

declare global {
  namespace Express {
    interface Request {
      currentUserId: string;
    }
  }
}

export function attachDemoUserContext(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  req.currentUserId = env.DEMO_USER_ID;
  next();
}

