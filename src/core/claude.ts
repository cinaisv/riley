import Anthropic from '@anthropic-ai/sdk';
import { buildSystemPrompt } from './systemPrompt';
import type { UserMemory } from '../types';

const client = new Anthropic();

export async function callClaude(
  memory: UserMemory,
  userText: string,
  isCrisis: boolean
): Promise<string> {
  const systemPrompt = buildSystemPrompt(memory.notes);

  const messages: Anthropic.MessageParam[] = [
    ...memory.recentMessages.map((m) => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    })),
    { role: 'user', content: userText },
  ];

  // Prepend a crisis reminder if detected — keeps the system prompt clean
  const crisisPrefix = isCrisis
    ? '[CRISIS FLAG DETECTED — follow crisis protocol immediately]\n\n'
    : '';

  const response = await client.messages.create({
    model: 'claude-opus-4-6',
    max_tokens: 512,
    system: crisisPrefix + systemPrompt,
    messages,
  });

  const block = response.content[0];
  return block.type === 'text' ? block.text.trim() : '';
}
