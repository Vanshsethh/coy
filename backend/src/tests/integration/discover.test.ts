import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { newDb } from 'pg-mem';
import { createApp } from '../../app.js';
import { initSchema, type DbPool } from '../../config/database.js';
import { seedDatabase } from '../../seed/seed.js';

describe('Discover API — Integration & Privacy Tests', () => {
  let db: DbPool;
  let app: ReturnType<typeof createApp>;

  beforeEach(async () => {
    const mem = newDb({ noAstCoverageCheck: true });
    const { Pool } = mem.adapters.createPg();
    db = new Pool() as unknown as DbPool;
    await initSchema(db);
    await seedDatabase(db, 'demo-user');
    app = createApp(db);
  });

  describe('GET /api/v1/health', () => {
    it('returns healthy status', async () => {
      const res = await request(app).get('/api/v1/health');
      expect(res.status).toBe(200);
      expect(res.body).toEqual({
        success: true,
        data: { status: 'healthy' },
      });
    });
  });

  describe('GET /api/v1/discover/feed', () => {
    it('returns unswiped profiles without exposing incoming likes', async () => {
      const res = await request(app).get('/api/v1/discover/feed?limit=10');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.profiles).toHaveLength(10);
      expect(res.body.data.pagination.hasMore).toBe(true);
      expect(res.body.data.pagination.nextCursor).toBe('profile-10');

      const serialized = JSON.stringify(res.body.data.profiles);
      expect(serialized).not.toContain('hasLikedCurrentUser');
      expect(serialized).not.toContain('incomingLike');
      expect(serialized).not.toContain('likedYou');
      expect(serialized).not.toContain('isInterestedInCurrentUser');
    });

    it('never returns already-swiped profiles or the current user', async () => {
      await request(app)
        .post('/api/v1/discover/swipe')
        .send({ profileId: 'profile-01', direction: 'LIKE' });

      await request(app)
        .post('/api/v1/discover/swipe')
        .send({ profileId: 'profile-02', direction: 'PASS' });

      const res = await request(app).get('/api/v1/discover/feed?limit=50');
      expect(res.status).toBe(200);
      const ids = (res.body.data.profiles as Array<{ id: string }>).map((p) => p.id);

      expect(ids).not.toContain('profile-01');
      expect(ids).not.toContain('profile-02');
      expect(ids).not.toContain('demo-user');
      expect(ids).toHaveLength(34);
    });
  });

  describe('POST /api/v1/discover/swipe', () => {
    it('records LIKE and creates match when mutual', async () => {
      const res = await request(app)
        .post('/api/v1/discover/swipe')
        .send({ profileId: 'profile-01', direction: 'LIKE' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.matched).toBe(true);
      expect(res.body.data.match.profile.id).toBe('profile-01');
    });

    it('records LIKE without match when not mutual', async () => {
      const res = await request(app)
        .post('/api/v1/discover/swipe')
        .send({ profileId: 'profile-02', direction: 'LIKE' });

      expect(res.status).toBe(200);
      expect(res.body.data.matched).toBe(false);
      expect(res.body.data.match).toBeUndefined();
    });

    it('records PASS without creating a match even when incoming like exists', async () => {
      const res = await request(app)
        .post('/api/v1/discover/swipe')
        .send({ profileId: 'profile-03', direction: 'PASS' });

      expect(res.status).toBe(200);
      expect(res.body.data.matched).toBe(false);
    });

    it('rejects invalid direction and nonexistent profile', async () => {
      const badDir = await request(app)
        .post('/api/v1/discover/swipe')
        .send({ profileId: 'profile-01', direction: 'SUPERLIKE' });
      expect(badDir.status).toBe(400);
      expect(badDir.body.success).toBe(false);

      const missing = await request(app)
        .post('/api/v1/discover/swipe')
        .send({ profileId: 'does-not-exist', direction: 'LIKE' });
      expect(missing.status).toBe(404);
      expect(missing.body.error.code).toBe('PROFILE_NOT_FOUND');
    });

    it('rejects self-swiping', async () => {
      const res = await request(app)
        .post('/api/v1/discover/swipe')
        .send({ profileId: 'demo-user', direction: 'LIKE' });
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('SELF_SWIPE_FORBIDDEN');
    });
  });

  describe('GET /api/v1/discover/matches', () => {
    it('returns mutual matches only and never exposes unilateral incoming likes', async () => {
      // Initially 0 mutual matches despite 8 seeded incoming likes
      const initial = await request(app).get('/api/v1/discover/matches');
      expect(initial.status).toBe(200);
      expect(initial.body.data.matches).toHaveLength(0);

      // Mutual match with profile-01
      await request(app)
        .post('/api/v1/discover/swipe')
        .send({ profileId: 'profile-01', direction: 'LIKE' });

      // Unilateral like to profile-02
      await request(app)
        .post('/api/v1/discover/swipe')
        .send({ profileId: 'profile-02', direction: 'LIKE' });

      const after = await request(app).get('/api/v1/discover/matches');
      expect(after.status).toBe(200);
      expect(after.body.data.matches).toHaveLength(1);
      expect(after.body.data.matches[0].profile.id).toBe('profile-01');
    });
  });
});

