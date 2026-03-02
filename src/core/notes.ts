import Anthropic from '@anthropic-ai/sdk';
import { getRecentMessagesForNotes, saveNotes, countUserMessages } from './memory';

const client = new Anthropic();

const NOTE_UPDATE_EVERY = 5; // every 5th user message

export async function maybeUpdateNotes(userId: number): Promise<void> {
  const total = countUserMessages(userId);
  if (total % NOTE_UPDATE_EVERY !== 0) return;

  // fire-and-forget — errors are silently swallowed
  updateNotes(userId).catch(() => undefined);
}

async function updateNotes(userId: number): Promise<void> {
  const messages = getRecentMessagesForNotes(userId, 30);
  if (messages.length === 0) return;

  const transcript = messages
    .map((m) => `${m.role === 'user' ? 'Person' : 'Riley'}: ${m.content}`)
    .join('\n');

  const response = await client.messages.create({
    model: 'claude-opus-4-6',
    max_tokens: 300,
    messages: [
      {
        role: 'user',
        content: `Based on this conversation, write a short paragraph (3–5 sentences) of notes about this person. Capture: their name (if mentioned), what they're currently struggling with, what seems to help them, any recurring patterns or themes, and anything important to remember. Write in third person, present tense. Be specific and concise — these notes will help a caring friend remember context next time.

Conversation:
${transcript}

Notes:`,
      },
    ],
  });

  const notes =
    response.content[0].type === 'text' ? response.content[0].text.trim() : '';

  if (notes) {
    saveNotes(userId, notes);
  }
}
