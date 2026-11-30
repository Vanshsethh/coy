import type { DbClient, DbPool } from '../../config/database.js';
import type { SwipeDirection, SwipeRecord, SwipeRow } from './swipe.types.js';

function mapRow(row: SwipeRow): SwipeRecord {
  return {
    id: row.id,
    swiperId: row.swiper_id,
    targetProfileId: row.target_profile_id,
    direction: row.direction,
    createdAt: new Date(row.created_at),
  };
}

export class SwipeRepository {
  constructor(private readonly db: DbPool) {}

  async findBySwiperAndTarget(
    swiperId: string,
    targetProfileId: string,
    client: DbClient = this.db
  ): Promise<SwipeRecord | null> {
    const result = await client.query<SwipeRow>(
      `SELECT id, swiper_id, target_profile_id, direction, created_at
       FROM swipes
       WHERE swiper_id = $1 AND target_profile_id = $2`,
      [swiperId, targetProfileId]
    );
    if (result.rows.length === 0) {
      return null;
    }
    return mapRow(result.rows[0]);
  }

  async create(
    swiperId: string,
    targetProfileId: string,
    direction: SwipeDirection,
    client: DbClient = this.db
  ): Promise<SwipeRecord> {
    const result = await client.query<SwipeRow>(
      `INSERT INTO swipes (swiper_id, target_profile_id, direction)
       VALUES ($1, $2, $3)
       ON CONFLICT (swiper_id, target_profile_id) DO NOTHING
       RETURNING id, swiper_id, target_profile_id, direction, created_at`,
      [swiperId, targetProfileId, direction]
    );

    if (result.rows.length > 0) {
      return mapRow(result.rows[0]);
    }

    const existing = await this.findBySwiperAndTarget(swiperId, targetProfileId, client);
    if (!existing) {
      throw new Error('Failed to insert or retrieve swipe');
    }
    return existing;
  }

  async hasLiked(
    swiperId: string,
    targetProfileId: string,
    client: DbClient = this.db
  ): Promise<boolean> {
    const result = await client.query<{ id: number }>(
      `SELECT id
       FROM swipes
       WHERE swiper_id = $1
         AND target_profile_id = $2
         AND direction = 'LIKE'
       LIMIT 1`,
      [swiperId, targetProfileId]
    );
    return result.rows.length > 0;
  }

  async countBySwiper(swiperId: string): Promise<number> {
    const result = await this.db.query<{ count: string | number }>(
      `SELECT COUNT(*) AS count FROM swipes WHERE swiper_id = $1`,
      [swiperId]
    );
    return Number(result.rows[0]?.count ?? 0);
  }

  async deleteBySwiper(swiperId: string, client: DbClient = this.db): Promise<void> {
    await client.query(`DELETE FROM swipes WHERE swiper_id = $1`, [swiperId]);
  }
}

