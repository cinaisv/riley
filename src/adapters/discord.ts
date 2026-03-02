import { Client, Events, GatewayIntentBits } from 'discord.js';
import { handleMessage } from '../core/riley';

export function startDiscord(): void {
  const token = process.env.DISCORD_BOT_TOKEN;

  if (!token) {
    console.log('[Discord] Missing DISCORD_BOT_TOKEN — skipping.');
    return;
  }

  const client = new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildMessages,
      GatewayIntentBits.MessageContent,
      GatewayIntentBits.DirectMessages,
    ],
  });

  client.once(Events.ClientReady, (c) => {
    console.log(`[Discord] Logged in as ${c.user.tag}`);
  });

  client.on(Events.MessageCreate, async (message) => {
    // Ignore bot messages and messages that don't mention Riley (in servers)
    if (message.author.bot) return;

    // In DMs always respond; in servers only respond when mentioned
    const isDM = message.channel.isDMBased();
    const mentioned = message.mentions.has(client.user!);
    if (!isDM && !mentioned) return;

    const text = message.content
      .replace(/<@!?\d+>/g, '')
      .trim();

    if (!text) return;

    try {
      const response = await handleMessage({
        platform: 'discord',
        platformUserId: message.author.id,
        text,
        displayName: message.author.displayName,
      });

      await message.reply(response.text);
    } catch (err) {
      console.error('[Discord] Error handling message:', err);
      await message.reply("Sorry, I'm having a moment — try again in a sec?");
    }
  });

  client.login(token);
}
