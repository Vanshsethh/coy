import { getPool, initSchema, withTransaction, type DbPool } from '../config/database.js';
import { env } from '../config/env.js';
import { SEED_PROFILES, SEEDED_INCOMING_LIKER_IDS } from './profiles.seed.js';

export async function seedDatabase(
  db: DbPool = getPool(),
  demoUserId: string = env.DEMO_USER_ID
): Promise<{ profilesCount: number; incomingLikesCount: number }> {
  await initSchema(db);

  await withTransaction(db, async (client) => {
    await client.query('DELETE FROM matches');
    await client.query('DELETE FROM swipes');
    await client.query('DELETE FROM profiles');

    for (const profile of SEED_PROFILES) {
      await client.query(
        `INSERT INTO profiles (id, name, age, photo_url, bio, city, college, interests, occupation)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9)`,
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
    }

    for (const likerId of SEEDED_INCOMING_LIKER_IDS) {
      await client.query(
        `INSERT INTO swipes (swiper_id, target_profile_id, direction)
         VALUES ($1, $2, 'LIKE')
         ON CONFLICT (swiper_id, target_profile_id) DO NOTHING`,
        [likerId, demoUserId]
      );
    }
  });

  return {
    profilesCount: SEED_PROFILES.length,
    incomingLikesCount: SEEDED_INCOMING_LIKER_IDS.length,
  };
}

const isDirectExecution =
  process.argv[1] &&
  (process.argv[1].endsWith('seed.ts') || process.argv[1].endsWith('seed.js'));

if (isDirectExecution) {
  const db = getPool();
  seedDatabase(db)
    .then(({ profilesCount, incomingLikesCount }) => {
      console.log(
        `Seeded ${profilesCount} profiles and ${incomingLikesCount} incoming likes for ${env.DEMO_USER_ID}.`
      );
      return db.end();
    })
    .then(() => process.exit(0))
    .catch(async (err) => {
      console.error('Seed failed:', err);
      await db.end();
      process.exit(1);
    });
}

