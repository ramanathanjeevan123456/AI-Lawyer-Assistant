import { env } from './config/env.js';
import { connectDatabase } from './config/db.js';
import { createApp } from './app.js';

async function bootstrap() {
  try {
    await connectDatabase(env.MONGODB_URI);
    console.log('[api] Connected to MongoDB');
  } catch (err) {
    console.warn('[api] MongoDB unavailable at startup (health will report down):', (err as Error).message);
  }

  const app = createApp();
  app.listen(env.API_PORT, () => {
    console.log(`[api] VERITAX AI Gateway listening on http://localhost:${env.API_PORT}`);
  });
}

bootstrap();
