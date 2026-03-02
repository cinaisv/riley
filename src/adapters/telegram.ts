import { Bot, webhookCallback } from 'grammy';
import type { Application } from 'express';
import { handleMessage } from '../core/riley';

export function registerTelegram(app: Application): void {
  const token = process.env.TELEGRAM_BOT_TOKEN;

  if (!token) {
    console.log('[Telegram] Missing TELEGRAM_BOT_TOKEN — skipping.');
    return;
  }

  const bot = new Bot(token);

  bot.on('message:text', async (ctx) => {
    const userId = String(ctx.from?.id ?? ctx.chat.id);
    const displayName = [ctx.from?.first_name, ctx.from?.last_name]
      .filter(Boolean)
      .join(' ') || undefined;

    try {
      const response = await handleMessage({
        platform: 'telegram',
        platformUserId: userId,
        text: ctx.message.text,
        displayName,
      });
      await ctx.reply(response.text);
    } catch (err) {
      console.error('[Telegram] Error handling message:', err);
      await ctx.reply("Sorry, I'm having a moment — try again in a sec?");
    }
  });

  // Register webhook route
  app.post('/webhook/telegram', webhookCallback(bot, 'express'));
  console.log('[Telegram] Webhook registered at POST /webhook/telegram');
}
