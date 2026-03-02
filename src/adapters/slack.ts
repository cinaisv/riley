import { App } from '@slack/bolt';
import { handleMessage } from '../core/riley';

export function startSlack(): void {
  const token = process.env.SLACK_BOT_TOKEN;
  const appToken = process.env.SLACK_APP_TOKEN;

  if (!token || !appToken) {
    console.log('[Slack] Missing SLACK_BOT_TOKEN or SLACK_APP_TOKEN — skipping.');
    return;
  }

  const app = new App({
    token,
    appToken,
    socketMode: true,
  });

  app.message(async ({ message, say }) => {
    // Only handle user messages (not bot messages)
    if (message.subtype) return;
    const msg = message as { user: string; text: string };
    if (!msg.text) return;

    try {
      const response = await handleMessage({
        platform: 'slack',
        platformUserId: msg.user,
        text: msg.text,
      });
      await say(response.text);
    } catch (err) {
      console.error('[Slack] Error handling message:', err);
      await say("Sorry, I'm having a moment — try again in a sec?");
    }
  });

  app.start().then(() => console.log('[Slack] Connected via Socket Mode'));
}
