import { useEffect, useRef, useState } from 'react';
import { MessageBubble } from './MessageBubble';
import { TypingIndicator } from './TypingIndicator';
import { sendMessage, loadHistory } from '../api';
import type { Message } from '../api';
import { useSession } from '../hooks/useSession';

export function ChatWindow() {
  const sessionId = useSession();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Load history on mount
  useEffect(() => {
    loadHistory(sessionId).then((history) => {
      if (history.length > 0) {
        setMessages(history);
      } else {
        // Show a greeting on first visit
        setMessages([
          {
            role: 'assistant',
            content: "Hey! I'm Riley 🌸 I'm so glad you're here. What's on your mind?",
          },
        ]);
      }
    });
  }, [sessionId]);

  // Scroll to bottom whenever messages change
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  async function handleSend() {
    const text = input.trim();
    if (!text || isTyping) return;

    setInput('');
    setError(null);
    setMessages((prev) => [...prev, { role: 'user', content: text }]);
    setIsTyping(true);

    try {
      const { reply } = await sendMessage(sessionId, text);
      setMessages((prev) => [...prev, { role: 'assistant', content: reply }]);
    } catch {
      setError("Riley's having a moment. Try again?");
    } finally {
      setIsTyping(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        maxWidth: 680,
        margin: '0 auto',
        padding: '0 16px',
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: '20px 0 16px',
          borderBottom: '1px solid #1e2130',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #fb7185, #f43f5e)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 22,
          }}
        >
          🌸
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: 18, color: '#f1f5f9' }}>Riley</div>
          <div style={{ fontSize: 13, color: '#64748b' }}>Your AI best friend</div>
        </div>
      </div>

      {/* Messages */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '20px 0',
        }}
      >
        {messages.map((msg, i) => (
          <MessageBubble key={i} message={msg} />
        ))}
        {isTyping && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #fb7185, #f43f5e)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 16,
              }}
            >
              🌸
            </div>
            <div
              style={{
                padding: '8px 14px',
                background: '#1e2130',
                borderRadius: '18px 18px 18px 4px',
              }}
            >
              <TypingIndicator />
            </div>
          </div>
        )}
        {error && (
          <div style={{ color: '#fb7185', fontSize: 13, textAlign: 'center', padding: 8 }}>
            {error}
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div
        style={{
          padding: '12px 0 24px',
          borderTop: '1px solid #1e2130',
          display: 'flex',
          gap: 10,
        }}
      >
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Talk to Riley..."
          rows={1}
          style={{
            flex: 1,
            background: '#1e2130',
            border: '1px solid #2d3348',
            borderRadius: 12,
            color: '#f1f5f9',
            fontSize: 15,
            padding: '10px 14px',
            resize: 'none',
            outline: 'none',
            fontFamily: 'inherit',
            lineHeight: 1.5,
          }}
        />
        <button
          onClick={handleSend}
          disabled={!input.trim() || isTyping}
          style={{
            background: input.trim() && !isTyping
              ? 'linear-gradient(135deg, #fb7185, #f43f5e)'
              : '#1e2130',
            border: 'none',
            borderRadius: 12,
            color: input.trim() && !isTyping ? '#fff' : '#475569',
            cursor: input.trim() && !isTyping ? 'pointer' : 'default',
            fontSize: 20,
            padding: '10px 16px',
            transition: 'background 0.2s',
          }}
        >
          ↑
        </button>
      </div>
    </div>
  );
}
