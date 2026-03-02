import { upsertUser, loadMemory, saveMessage, touchUser } from './memory';
import { detectCrisis } from './crisis';
import { callClaude } from './claude';
import { maybeUpdateNotes } from './notes';
import type { InboundMessage, RileyResponse } from '../types';

export async function handleMessage(msg: InboundMessage): Promise<RileyResponse> {
  const { platform, platformUserId, text, displayName } = msg;

  // 1. UPSERT user → get userId
  const userId = upsertUser(platform, platformUserId, displayName);

  // 2. Load memory (last 20 msgs + notes)
  const memory = loadMemory(userId);

  // 3. Fast local crisis detection (no API call)
  const isCrisis = detectCrisis(text);

  // 4. Save user message
  saveMessage(userId, 'user', text);

  // 5. Call Claude
  const responseText = await callClaude(memory, text, isCrisis);

  // 6. Save Riley's response
  saveMessage(userId, 'assistant', responseText);

  // 7. Touch last_seen_at
  touchUser(userId);

  // 8. Maybe update notes (fire-and-forget, every 5th user msg)
  maybeUpdateNotes(userId).catch(() => undefined);

  return { text: responseText, isCrisisResponse: isCrisis };
}
