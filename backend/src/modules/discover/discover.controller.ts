import type { Request, Response } from 'express';
import { sendSuccess } from '../../shared/utils/response.js';
import type { DiscoverService } from './discover.service.js';
import type {
  CreateMessageBodyInput,
  CreateProfileBodyInput,
  FeedQueryInput,
  SwipeBodyInput,
} from './discover.validation.js';

export class DiscoverController {
  constructor(private readonly discoverService: DiscoverService) {}

  getFeed = async (req: Request, res: Response): Promise<void> => {
    const { limit, cursor } = req.query as unknown as FeedQueryInput;
    const data = await this.discoverService.getFeed(req.currentUserId, limit, cursor);
    sendSuccess(res, data);
  };

  postSwipe = async (req: Request, res: Response): Promise<void> => {
    const { profileId, direction } = req.body as SwipeBodyInput;
    const data = await this.discoverService.recordSwipe(
      req.currentUserId,
      profileId,
      direction
    );
    sendSuccess(res, data);
  };

  getMatches = async (req: Request, res: Response): Promise<void> => {
    const data = await this.discoverService.getMatches(req.currentUserId);
    sendSuccess(res, data);
  };

  getStats = async (req: Request, res: Response): Promise<void> => {
    const data = await this.discoverService.getStats(req.currentUserId);
    sendSuccess(res, data);
  };

  resetDemo = async (req: Request, res: Response): Promise<void> => {
    const data = await this.discoverService.resetDemo(req.currentUserId);
    sendSuccess(res, data);
  };

  createProfile = async (req: Request, res: Response): Promise<void> => {
    const body = req.body as CreateProfileBodyInput;
    const data = await this.discoverService.createProfile(req.currentUserId, body);
    sendSuccess(res, data, 201);
  };

  getMatchMessages = async (req: Request, res: Response): Promise<void> => {
    const matchId = Number(req.params.matchId);
    const data = await this.discoverService.getMatchMessages(req.currentUserId, matchId);
    sendSuccess(res, data);
  };

  sendMatchMessage = async (req: Request, res: Response): Promise<void> => {
    const matchId = Number(req.params.matchId);
    const { text } = req.body as CreateMessageBodyInput;
    const data = await this.discoverService.sendMatchMessage(
      req.currentUserId,
      matchId,
      text
    );
    sendSuccess(res, data, 201);
  };
}

