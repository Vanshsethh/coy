import type { DbClient, DbPool } from '../../config/database.js';
import { mapRowToPublicProfile, type ProfileRow, type PublicProfile } from './profile.types.js';

export class ProfileRepository {
  constructor(private readonly db: DbPool) {}

  async findById(id: string, client: DbClient = this.db): Promise<PublicProfile | null> {
    const result = await client.query<ProfileRow>(
      `SELECT id, name, age, photo_url, bio, city, college, interests, occupation
       FROM profiles
       WHERE id = $1`,
      [id]
    );
    if (result.rows.length === 0) {
      return null;
    }
    return mapRowToPublicProfile(result.rows[0]);
  }

  async findUnswipedFeed(
    currentUserId: string,
    limit: number,
    cursor?: string
  ): Promise<{ profiles: PublicProfile[]; nextCursor: string | null; hasMore: boolean }> {
    const fetchLimit = limit + 1;
    const params: unknown[] = [currentUserId];
    let cursorClause = '';

    if (cursor) {
      params.push(cursor);
      cursorClause = `AND p.id > $${params.length}`;
    }

    params.push(fetchLimit);
    const limitParamIndex = params.length;

    const query = `
      SELECT p.id, p.name, p.age, p.photo_url, p.bio, p.city, p.college, p.interests, p.occupation
      FROM profiles p
      LEFT JOIN swipes s
        ON s.target_profile_id = p.id
        AND s.swiper_id = $1
      WHERE p.id <> $1
        AND s.id IS NULL
        ${cursorClause}
      ORDER BY p.id ASC
      LIMIT $${limitParamIndex}
    `;

    const result = await this.db.query<ProfileRow>(query, params);
    const hasMore = result.rows.length > limit;
    const sliced = hasMore ? result.rows.slice(0, limit) : result.rows;
    const profiles = sliced.map(mapRowToPublicProfile);
    const nextCursor = hasMore && profiles.length > 0 ? profiles[profiles.length - 1].id : null;

    return {
      profiles,
      nextCursor,
      hasMore,
    };
  }

  async create(
    profile: Omit<PublicProfile, 'id'> & { id: string },
    client: DbClient = this.db
  ): Promise<PublicProfile> {
    const result = await client.query<ProfileRow>(
      `INSERT INTO profiles (id, name, age, photo_url, bio, city, college, interests, occupation)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9)
       RETURNING id, name, age, photo_url, bio, city, college, interests, occupation`,
      [
        profile.id,
        profile.name,
        profile.age,
        profile.photoUrl,
        profile.bio,
        profile.city,
        profile.college,
        JSON.stringify(profile.interests),
        profile.occupation,
      ]
    );
    return mapRowToPublicProfile(result.rows[0]);
  }

  async countUnswiped(currentUserId: string): Promise<number> {
    const result = await this.db.query<{ count: string | number }>(
      `SELECT COUNT(*) AS count
       FROM profiles p
       LEFT JOIN swipes s
         ON s.target_profile_id = p.id
         AND s.swiper_id = $1
       WHERE p.id <> $1
         AND s.id IS NULL`,
      [currentUserId]
    );
    return Number(result.rows[0]?.count ?? 0);
  }
}

