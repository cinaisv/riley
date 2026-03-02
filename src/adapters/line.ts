import {
  messagingApi,
  middleware,
  WebhookEvent,
  TextMessage,
} from '@line/bot-sdk';
import type { Application } from 'express';
import { handleMessage } from '../core/riley';

export function registerLine(app: Application): void {
  const channelAccessToken = process.env.LINE_CHANNEL_ACCESS_TOKEN;
  const channelSecret = process.env.LINE_CHANNEL_SECRET;

  if (!channelAccessToken || !channelSecret) {
    console.log('[LINE] Missing LINE_CHANNEL_ACCESS_TOKEN or LINE_CHANNEL_SECRET — skipping.');
    return;
  }

  const client = new messagingApi.MessagingApiClient({ channelAccessToken });

  const lineMiddleware = middleware({ channelSecret });

  app.post('/webhook/line', lineMiddleware, async (req, res) => {
    res.status(200).end(); // Acknowledge immediately

    const events: WebhookEvent[] = req.body.events ?? [];

    for (const event of events) {
      if (event.type !== 'message' || event.message.type !== 'text') continue;

      const src = event.source as { userId?: string; groupId?: string };
      const userId = src.userId ?? src.groupId ?? 'unknown';
      const text = event.message.text;

      let displayName: string | undefined;
      try {
        if (event.source.type === 'user' && event.source.userId) {
          const profile = await client.getProfile(event.source.userId);
          displayName = profile.displayName;
        }
      } catch {
        // profile fetch is best-effort
      }

      try {
        const response = await handleMessage({
          platform: 'line',
          platformUserId: userId,
          text,
          displayName,
        });

        const replyMessage: TextMessage = {
          type: 'text',
          text: response.text,
        };
        await client.replyMessage({
          replyToken: event.replyToken,
          messages: [replyMessage],
        });
      } catch (err) {
        console.error('[LINE] Error handling message:', err);
      }
    }
  });

  console.log('[LINE] Webhook registered at POST /webhook/line');
}
