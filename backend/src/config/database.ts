import { Pool, type PoolClient, type QueryResult, type QueryResultRow } from 'pg';
import { newDb } from 'pg-mem';
import { env } from './env.js';

export interface DbClient {
  query<T extends QueryResultRow = QueryResultRow>(
    text: string,
    params?: unknown[]
  ): Promise<QueryResult<T>>;
  release?: () => void;
}

export interface DbPool {
  query<T extends QueryResultRow = QueryResultRow>(
    text: string,
    params?: unknown[]
  ): Promise<QueryResult<T>>;
  connect(): Promise<DbClient>;
  end(): Promise<void>;
}

let pool: DbPool | null = null;

export function getPool(): DbPool {
  if (!pool) {
    pool = new Pool({
      connectionString: env.DATABASE_URL,
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
    });
  }
  return pool;
}

export function setPool(customPool: DbPool): void {
  pool = customPool;
}

export async function initDatabaseWithFallback(): Promise<{
  db: DbPool;
  isInMemory: boolean;
}> {
  const pgPool = getPool();
  try {
    await pgPool.query('SELECT 1');
    return { db: pgPool, isInMemory: false };
  } catch (err) {
    if (env.NODE_ENV === 'production') {
      throw err;
    }
    console.warn(
      'PostgreSQL is not reachable locally; falling back to in-memory PostgreSQL (pg-mem) for demo mode.'
    );
    const mem = newDb({ noAstCoverageCheck: true });
    const { Pool: MemPool } = mem.adapters.createPg();
    const memPool = new MemPool() as unknown as DbPool;
    setPool(memPool);
    return { db: memPool, isInMemory: true };
  }
}

export async function initSchema(db: DbPool = getPool()): Promise<void> {
  await db.query(`
    CREATE TABLE IF NOT EXISTS profiles (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      age INTEGER NOT NULL,
      photo_url TEXT NOT NULL,
      bio TEXT NOT NULL,
      city TEXT NOT NULL,
      college TEXT,
      interests JSONB NOT NULL DEFAULT '[]'::jsonb,
      occupation TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await db.query(`
    CREATE TABLE IF NOT EXISTS swipes (
      id SERIAL PRIMARY KEY,
      swiper_id TEXT NOT NULL,
      target_profile_id TEXT NOT NULL,
      direction TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (swiper_id, target_profile_id)
    );
  `);

  await db.query(`
    CREATE INDEX IF NOT EXISTS idx_swipes_swiper_id ON swipes (swiper_id);
  `);

  await db.query(`
    CREATE INDEX IF NOT EXISTS idx_swipes_target_direction ON swipes (target_profile_id, direction);
  `);

  await db.query(`
    CREATE TABLE IF NOT EXISTS matches (
      id SERIAL PRIMARY KEY,
      user_one_id TEXT NOT NULL,
      user_two_id TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (user_one_id, user_two_id)
    );
  `);

  await db.query(`
    CREATE INDEX IF NOT EXISTS idx_matches_users ON matches (user_one_id, user_two_id);
  `);

  await db.query(`
    CREATE TABLE IF NOT EXISTS messages (
      id SERIAL PRIMARY KEY,
      match_id INTEGER NOT NULL,
      sender_id TEXT NOT NULL,
      text TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await db.query(`
    CREATE INDEX IF NOT EXISTS idx_messages_match_id ON messages (match_id);
  `);
}

export async function withTransaction<T>(
  db: DbPool,
  fn: (client: DbClient) => Promise<T>
): Promise<T> {
  const client = await db.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    if (typeof (client as PoolClient).release === 'function') {
      (client as PoolClient).release();
    }
  }
}
