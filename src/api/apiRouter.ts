import { Router } from 'express';
import { handleMessage } from '../core/riley';
import { upsertUser, loadMemory } from '../core/memory';

const router = Router();

// POST /api/chat
router.post('/chat', async (req, res) => {
  const { sessionId, text } = req.body as { sessionId?: string; text?: string };

  if (!sessionId || typeof sessionId !== 'string') {
    res.status(400).json({ error: 'sessionId is required' });
    return;
  }
  if (!text || typeof text !== 'string' || !text.trim()) {
    res.status(400).json({ error: 'text is required' });
    return;
  }

  try {
    const response = await handleMessage({
      platform: 'web',
      platformUserId: sessionId,
      text: text.trim(),
    });
    res.json({ reply: response.text, isCrisisResponse: response.isCrisisResponse });
  } catch (err) {
    console.error('[API] /api/chat error:', err);
    res.status(500).json({ error: 'Something went wrong' });
  }
});

// GET /api/history/:sessionId
router.get('/history/:sessionId', (req, res) => {
  const { sessionId } = req.params;

  try {
    const userId = upsertUser('web', sessionId);
    const memory = loadMemory(userId);
    res.json({ messages: memory.recentMessages });
  } catch (err) {
    console.error('[API] /api/history error:', err);
    res.status(500).json({ error: 'Something went wrong' });
  }
});

export default router;
