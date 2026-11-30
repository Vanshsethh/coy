import { withTransaction, type DbPool } from '../../config/database.js';
import { AppError } from '../../shared/errors/AppError.js';
import { ErrorCodes } from '../../shared/errors/errorCodes.js';
import type { MatchRepository } from '../matches/match.repository.js';
import type { ChatMessage, MatchWithProfile } from '../matches/match.types.js';
import type { ProfileRepository } from '../profiles/profile.repository.js';
import type { PublicProfile } from '../profiles/profile.types.js';
import type { SwipeRepository } from '../swipes/swipe.repository.js';
import type { SwipeDirection } from '../swipes/swipe.types.js';

export interface FeedResponse {
  profiles: PublicProfile[];
  pagination: {
    nextCursor: string | null;
    hasMore: boolean;
  };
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

export interface DiscoverStats {
  remainingProfiles: number;
  swipedProfiles: number;
  mutualMatches: number;
}

export class DiscoverService {
  constructor(
    private readonly db: DbPool,
    private readonly profileRepo: ProfileRepository,
    private readonly swipeRepo: SwipeRepository,
    private readonly matchRepo: MatchRepository
  ) {}

  async getFeed(
    currentUserId: string,
    limit: number,
    cursor?: string
  ): Promise<FeedResponse> {
    const { profiles, nextCursor, hasMore } = await this.profileRepo.findUnswipedFeed(
      currentUserId,
      limit,
      cursor
    );

    return {
      profiles,
      pagination: {
        nextCursor,
        hasMore,
      },
    };
  }

  async recordSwipe(
    currentUserId: string,
    profileId: string,
    direction: SwipeDirection
  ): Promise<SwipeResult> {
    if (profileId === currentUserId) {
      throw new AppError(
        400,
        ErrorCodes.SELF_SWIPE_FORBIDDEN,
        'You cannot swipe on your own profile'
      );
    }

    return withTransaction(this.db, async (client) => {
      const targetProfile = await this.profileRepo.findById(profileId, client);
      if (!targetProfile) {
        throw new AppError(404, ErrorCodes.PROFILE_NOT_FOUND, 'Profile not found');
      }

      const existingSwipe = await this.swipeRepo.findBySwiperAndTarget(
        currentUserId,
        profileId,
        client
      );

      if (existingSwipe) {
        if (existingSwipe.direction === 'LIKE') {
          const existingMatch = await this.matchRepo.findByUsers(
            currentUserId,
            profileId,
            client
          );
          if (existingMatch) {
            return {
              swipe: {
                profileId,
                direction: existingSwipe.direction,
              },
              matched: true,
              match: {
                id: existingMatch.id,
                profile: {
                  id: targetProfile.id,
                  name: targetProfile.name,
                  photoUrl: targetProfile.photoUrl,
                },
              },
            };
          }
        }

        return {
          swipe: {
            profileId,
            direction: existingSwipe.direction,
          },
          matched: false,
        };
      }

      await this.swipeRepo.create(currentUserId, profileId, direction, client);

      if (direction === 'PASS') {
        return {
          swipe: {
            profileId,
            direction: 'PASS',
          },
          matched: false,
        };
      }

      const reciprocalLike = await this.swipeRepo.hasLiked(
        profileId,
        currentUserId,
        client
      );

      if (!reciprocalLike) {
        return {
          swipe: {
            profileId,
            direction: 'LIKE',
          },
          matched: false,
        };
      }

      const match = await this.matchRepo.createOrFind(
        currentUserId,
        profileId,
        client
      );

      return {
        swipe: {
          profileId,
          direction: 'LIKE',
        },
        matched: true,
        match: {
          id: match.id,
          profile: {
            id: targetProfile.id,
            name: targetProfile.name,
            photoUrl: targetProfile.photoUrl,
          },
        },
      };
    });
  }

  async getMatches(currentUserId: string): Promise<{ matches: MatchWithProfile[] }> {
    const matches = await this.matchRepo.findMatchesForUser(currentUserId);
    return { matches };
  }

  async getStats(currentUserId: string): Promise<DiscoverStats> {
    const [remainingProfiles, swipedProfiles, mutualMatches] = await Promise.all([
      this.profileRepo.countUnswiped(currentUserId),
      this.swipeRepo.countBySwiper(currentUserId),
      this.matchRepo.countForUser(currentUserId),
    ]);

    return {
      remainingProfiles,
      swipedProfiles,
      mutualMatches,
    };
  }

  async resetDemo(currentUserId: string): Promise<{ reset: true }> {
    await withTransaction(this.db, async (client) => {
      await this.matchRepo.deleteForUser(currentUserId, client);
      await this.swipeRepo.deleteBySwiper(currentUserId, client);
    });
    return { reset: true };
  }

  async createProfile(
    currentUserId: string,
    input: {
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
  ): Promise<{ profile: PublicProfile }> {
    const id = `profile-custom-${Date.now()}`;
    const fallbackNum = (Date.now() % 80) + 1;
    const photoUrl =
      input.photoUrl && input.photoUrl.length > 0
        ? input.photoUrl
        : `https://randomuser.me/api/portraits/lego/${fallbackNum % 9}.jpg`;

    const profile = await withTransaction(this.db, async (client) => {
      const created = await this.profileRepo.create(
        {
          id,
          name: input.name,
          age: input.age,
          photoUrl,
          bio: input.bio,
          city: input.city,
          college: input.college || null,
          occupation: input.occupation || null,
          interests: input.interests,
        },
        client
      );

      if (input.likesDemoUser) {
        await this.swipeRepo.create(created.id, currentUserId, 'LIKE', client);
      }

      return created;
    });

    return { profile };
  }

  async getMatchMessages(
    currentUserId: string,
    matchId: number
  ): Promise<{ messages: ChatMessage[] }> {
    const match = await this.matchRepo.findByIdForUser(matchId, currentUserId);
    if (!match) {
      throw new AppError(404, ErrorCodes.NOT_FOUND, 'Match not found');
    }
    const messages = await this.matchRepo.getMessages(matchId);
    return { messages };
  }

  async sendMatchMessage(
    currentUserId: string,
    matchId: number,
    text: string
  ): Promise<{ messages: ChatMessage[] }> {
    const match = await this.matchRepo.findByIdForUser(matchId, currentUserId);
    if (!match) {
      throw new AppError(404, ErrorCodes.NOT_FOUND, 'Match not found');
    }

    const otherUserId =
      match.userOneId === currentUserId ? match.userTwoId : match.userOneId;

    const sent = await this.matchRepo.addMessage(matchId, currentUserId, text);

    // Demo auto-reply on the first message or quick response for interactive demo feel
    const existing = await this.matchRepo.getMessages(matchId);
    const otherProfile = await this.profileRepo.findById(otherUserId);
    if (otherProfile && existing.filter((m) => m.senderId === currentUserId).length === 1) {
      const replyText = `Hey! So glad we matched 😊 ${
        otherProfile.interests[0]
          ? `Notice you're around ${otherProfile.city} — big into ${otherProfile.interests[0].toLowerCase()} too!`
          : `How's your week going in ${otherProfile.city}?`
      }`;
      const reply = await this.matchRepo.addMessage(matchId, otherUserId, replyText);
      return { messages: [sent, reply] };
    }

    return { messages: [sent] };
  }
}

