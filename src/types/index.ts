export interface InboundMessage {
  platform: 'slack' | 'telegram' | 'line' | 'discord' | 'web';
  platformUserId: string;
  text: string;
  displayName?: string;
}

export interface RileyResponse {
  text: string;
  isCrisisResponse: boolean;
}

export interface UserMemory {
  userId: number;
  notes: string;
  recentMessages: Array<{ role: 'user' | 'assistant'; content: string }>;
}

export interface DbUser {
  id: number;
  platform: string;
  platform_user_id: string;
  display_name: string | null;
  created_at: string;
  last_seen_at: string;
}

export interface DbMessage {
  id: number;
  user_id: number;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
}

export interface DbUserNotes {
  id: number;
  user_id: number;
  notes: string;
  updated_at: string;
}
