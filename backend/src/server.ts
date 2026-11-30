import { createApp } from './app.js';
import { initDatabaseWithFallback, initSchema } from './config/database.js';
import { env } from './config/env.js';
import { seedDatabase } from './seed/seed.js';

async function bootstrap(): Promise<void> {
  const { db, isInMemory } = await initDatabaseWithFallback();
  await initSchema(db);

  const countResult = await db.query<{ count: string | number }>(
    'SELECT COUNT(*) AS count FROM profiles'
  );
  const existingCount = Number(countResult.rows[0]?.count ?? 0);
  if (existingCount === 0) {
    const { profilesCount, incomingLikesCount } = await seedDatabase(db, env.DEMO_USER_ID);
    console.log(
      `Auto-seeded ${profilesCount} profiles and ${incomingLikesCount} incoming likes (${isInMemory ? 'in-memory pg-mem' : 'PostgreSQL'}).`
    );
  }

  const app = createApp(db);

  const server = app.listen(env.PORT, () => {
    console.log(`Coy Discover server listening on http://localhost:${env.PORT}`);
  });

  const shutdown = async () => {
    server.close(async () => {
      await db.end();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

bootstrap().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
