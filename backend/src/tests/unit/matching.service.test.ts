import { beforeEach, describe, expect, it } from 'vitest';
import { newDb } from 'pg-mem';
import type { DbPool } from '../../config/database.js';
import { initSchema } from '../../config/database.js';
import { DiscoverService } from '../../modules/discover/discover.service.js';
import { MatchRepository } from '../../modules/matches/match.repository.js';
import { ProfileRepository } from '../../modules/profiles/profile.repository.js';
import { SwipeRepository } from '../../modules/swipes/swipe.repository.js';
import { seedDatabase } from '../../seed/seed.js';

describe('DiscoverService — Matching Unit Tests', () => {
  let db: DbPool;
  let service: DiscoverService;
  const demoUserId = 'demo-user';

  beforeEach(async () => {
    const mem = newDb({ noAstCoverageCheck: true });
    const { Pool } = mem.adapters.createPg();
    db = new Pool() as unknown as DbPool;
    await initSchema(db);
    await seedDatabase(db, demoUserId);

    service = new DiscoverService(
      db,
      new ProfileRepository(db),
      new SwipeRepository(db),
      new MatchRepository(db)
    );
  });

  it('returns matched=false when liking a profile with no reciprocal like', async () => {
    // profile-02 did not like demo-user
    const result = await service.recordSwipe(demoUserId, 'profile-02', 'LIKE');
    expect(result.matched).toBe(false);
    expect(result.match).toBeUndefined();
    expect(result.swipe).toEqual({ profileId: 'profile-02', direction: 'LIKE' });
  });

  it('creates a mutual match when liking a profile that already liked the user', async () => {
    // profile-01 is in SEEDED_INCOMING_LIKER_IDS
    const result = await service.recordSwipe(demoUserId, 'profile-01', 'LIKE');
    expect(result.matched).toBe(true);
    expect(result.match).toBeDefined();
    expect(result.match?.profile.id).toBe('profile-01');
    expect(result.match?.profile.name).toBe('Aanya Sharma');
  });

  it('never creates a match on PASS even if the profile liked the user', async () => {
    // profile-01 has liked demo-user
    const result = await service.recordSwipe(demoUserId, 'profile-01', 'PASS');
    expect(result.matched).toBe(false);
    expect(result.match).toBeUndefined();

    const matches = await service.getMatches(demoUserId);
    expect(matches.matches).toHaveLength(0);
  });

  it('handles duplicate swipe idempotently without creating duplicate matches', async () => {
    const first = await service.recordSwipe(demoUserId, 'profile-01', 'LIKE');
    const second = await service.recordSwipe(demoUserId, 'profile-01', 'LIKE');

    expect(first.matched).toBe(true);
    expect(second.matched).toBe(true);
    expect(second.match?.id).toBe(first.match?.id);

    const matches = await service.getMatches(demoUserId);
    expect(matches.matches).toHaveLength(1);
  });

  it('does not create another match if a match already exists', async () => {
    const matchRepo = new MatchRepository(db);
    const preExisting = await matchRepo.createOrFind(demoUserId, 'profile-03');

    const result = await service.recordSwipe(demoUserId, 'profile-03', 'LIKE');
    expect(result.matched).toBe(true);
    expect(result.match?.id).toBe(preExisting.id);

    const matches = await service.getMatches(demoUserId);
    expect(matches.matches).toHaveLength(1);
  });
});

