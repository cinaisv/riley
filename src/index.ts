import 'dotenv/config';
import { createApp } from './server';
import { startSlack } from './adapters/slack';
import { startDiscord } from './adapters/discord';
import { getDb } from './db/database';

// Ensure DB is initialized on startup
getDb();

const PORT = parseInt(process.env.PORT ?? '3000', 10);

const app = createApp();

app.listen(PORT, () => {
  console.log(`[Riley] Server running on http://localhost:${PORT}`);
});

// Start gateway-mode adapters (they manage their own connections)
startSlack();
startDiscord();
