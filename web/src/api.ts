export interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export async function sendMessage(
  sessionId: string,
  text: string
): Promise<{ reply: string; isCrisisResponse: boolean }> {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sessionId, text }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export async function loadHistory(sessionId: string): Promise<Message[]> {
  const res = await fetch(`/api/history/${encodeURIComponent(sessionId)}`);
  if (!res.ok) return [];
  const data = await res.json();
  return (data.messages ?? []).map((m: { role: string; content: string }) => ({
    role: m.role as 'user' | 'assistant',
    content: m.content,
  }));
}
