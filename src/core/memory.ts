import { getDb } from '../db/database';
import type { DbUser, DbMessage, UserMemory } from '../types';

const MESSAGE_WINDOW = 20;

export function upsertUser(
  platform: string,
  platformUserId: string,
  displayName?: string
): number {
  const db = getDb();

  db.prepare(`
    INSERT INTO users (platform, platform_user_id, display_name)
    VALUES (?, ?, ?)
    ON CONFLICT(platform, platform_user_id) DO UPDATE SET
      display_name = COALESCE(excluded.display_name, display_name),
      last_seen_at = datetime('now')
  `).run(platform, platformUserId, displayName ?? null);

  const user = db
    .prepare('SELECT id FROM users WHERE platform = ? AND platform_user_id = ?')
    .get(platform, platformUserId) as Pick<DbUser, 'id'>;

  return user.id;
}

export function touchUser(userId: number): void {
  getDb()
    .prepare(`UPDATE users SET last_seen_at = datetime('now') WHERE id = ?`)
    .run(userId);
}

export function saveMessage(
  userId: number,
  role: 'user' | 'assistant',
  content: string
): void {
  getDb()
    .prepare('INSERT INTO messages (user_id, role, content) VALUES (?, ?, ?)')
    .run(userId, role, content);
}

export function loadMemory(userId: number): UserMemory {
  const db = getDb();

  const rows = db
    .prepare(`
      SELECT role, content FROM messages
      WHERE user_id = ?
      ORDER BY created_at DESC
      LIMIT ?
    `)
    .all(userId, MESSAGE_WINDOW) as Pick<DbMessage, 'role' | 'content'>[];

  const recentMessages = rows.reverse().map((r) => ({
    role: r.role as 'user' | 'assistant',
    content: r.content,
  }));

  const notesRow = db
    .prepare('SELECT notes FROM user_notes WHERE user_id = ?')
    .get(userId) as Pick<{ notes: string }, 'notes'> | undefined;

  return {
    userId,
    notes: notesRow?.notes ?? '',
    recentMessages,
  };
}

export function countUserMessages(userId: number): number {
  const row = getDb()
    .prepare(`SELECT COUNT(*) as cnt FROM messages WHERE user_id = ? AND role = 'user'`)
    .get(userId) as { cnt: number };
  return row.cnt;
}

export function getRecentMessagesForNotes(userId: number, limit = 30): Array<{ role: 'user' | 'assistant'; content: string }> {
  const rows = getDb()
    .prepare(`
      SELECT role, content FROM messages
      WHERE user_id = ?
      ORDER BY created_at DESC
      LIMIT ?
    `)
    .all(userId, limit) as Pick<DbMessage, 'role' | 'content'>[];

  return rows.reverse().map((r) => ({
    role: r.role as 'user' | 'assistant',
    content: r.content,
  }));
}

export function saveNotes(userId: number, notes: string): void {
  getDb().prepare(`
    INSERT INTO user_notes (user_id, notes, updated_at)
    VALUES (?, ?, datetime('now'))
    ON CONFLICT(user_id) DO UPDATE SET
      notes = excluded.notes,
      updated_at = datetime('now')
  `).run(userId, notes);
}
