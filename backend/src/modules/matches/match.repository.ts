import type { DbClient, DbPool } from '../../config/database.js';
import { mapRowToPublicProfile } from '../profiles/profile.types.js';
import type {
  ChatMessage,
  ChatMessageRow,
  MatchJoinRow,
  MatchRecord,
  MatchRow,
  MatchWithProfile,
} from './match.types.js';

export function normalizePair(userA: string, userB: string): [string, string] {
  return userA < userB ? [userA, userB] : [userB, userA];
}

function mapMatchRow(row: MatchRow): MatchRecord {
  return {
    id: String(row.id),
    userOneId: row.user_one_id,
    userTwoId: row.user_two_id,
    createdAt: new Date(row.created_at),
  };
}

export class MatchRepository {
  constructor(private readonly db: DbPool) {}

  async findByUsers(
    userA: string,
    userB: string,
    client: DbClient = this.db
  ): Promise<MatchRecord | null> {
    const [userOneId, userTwoId] = normalizePair(userA, userB);
    const result = await client.query<MatchRow>(
      `SELECT id, user_one_id, user_two_id, created_at
       FROM matches
       WHERE user_one_id = $1 AND user_two_id = $2`,
      [userOneId, userTwoId]
    );
    if (result.rows.length === 0) {
      return null;
    }
    return mapMatchRow(result.rows[0]);
  }

  async createOrFind(
    userA: string,
    userB: string,
    client: DbClient = this.db
  ): Promise<MatchRecord> {
    const [userOneId, userTwoId] = normalizePair(userA, userB);
    const result = await client.query<MatchRow>(
      `INSERT INTO matches (user_one_id, user_two_id)
       VALUES ($1, $2)
       ON CONFLICT (user_one_id, user_two_id) DO NOTHING
       RETURNING id, user_one_id, user_two_id, created_at`,
      [userOneId, userTwoId]
    );

    if (result.rows.length > 0) {
      return mapMatchRow(result.rows[0]);
    }

    const existing = await this.findByUsers(userOneId, userTwoId, client);
    if (!existing) {
      throw new Error('Failed to create or retrieve match');
    }
    return existing;
  }

  async findMatchesForUser(userId: string): Promise<MatchWithProfile[]> {
    const result = await this.db.query<MatchJoinRow>(
      `SELECT
         m.id AS match_id,
         m.created_at AS matched_at,
         p.id,
         p.name,
         p.age,
         p.photo_url,
         p.bio,
         p.city,
         p.college,
         p.interests,
         p.occupation
       FROM matches m
       INNER JOIN profiles p
         ON p.id = CASE
           WHEN m.user_one_id = $1 THEN m.user_two_id
           ELSE m.user_one_id
         END
       WHERE m.user_one_id = $1 OR m.user_two_id = $1
       ORDER BY m.created_at DESC, m.id DESC`,
      [userId]
    );

    return result.rows.map((row) => ({
      id: String(row.match_id),
      matchedAt: new Date(row.matched_at).toISOString(),
      profile: mapRowToPublicProfile(row),
    }));
  }

  async countForUser(userId: string): Promise<number> {
    const result = await this.db.query<{ count: string | number }>(
      `SELECT COUNT(*) AS count
       FROM matches
       WHERE user_one_id = $1 OR user_two_id = $1`,
      [userId]
    );
    return Number(result.rows[0]?.count ?? 0);
  }

  async deleteForUser(userId: string, client: DbClient = this.db): Promise<void> {
    await client.query(
      `DELETE FROM matches WHERE user_one_id = $1 OR user_two_id = $1`,
      [userId]
    );
  }

  async findByIdForUser(
    matchId: number,
    userId: string
  ): Promise<MatchRecord | null> {
    const result = await this.db.query<MatchRow>(
      `SELECT id, user_one_id, user_two_id, created_at
       FROM matches
       WHERE id = $1 AND (user_one_id = $2 OR user_two_id = $2)`,
      [matchId, userId]
    );
    if (result.rows.length === 0) return null;
    return mapMatchRow(result.rows[0]);
  }

  async getMessages(matchId: number): Promise<ChatMessage[]> {
    const result = await this.db.query<ChatMessageRow>(
      `SELECT id, match_id, sender_id, text, created_at
       FROM messages
       WHERE match_id = $1
       ORDER BY created_at ASC, id ASC`,
      [matchId]
    );
    return result.rows.map((row) => ({
      id: String(row.id),
      matchId: String(row.match_id),
      senderId: row.sender_id,
      text: row.text,
      createdAt: new Date(row.created_at).toISOString(),
    }));
  }

  async addMessage(
    matchId: number,
    senderId: string,
    text: string
  ): Promise<ChatMessage> {
    const result = await this.db.query<ChatMessageRow>(
      `INSERT INTO messages (match_id, sender_id, text)
       VALUES ($1, $2, $3)
       RETURNING id, match_id, sender_id, text, created_at`,
      [matchId, senderId, text]
    );
    const row = result.rows[0];
    return {
      id: String(row.id),
      matchId: String(row.match_id),
      senderId: row.sender_id,
      text: row.text,
      createdAt: new Date(row.created_at).toISOString(),
    };
  }
}

