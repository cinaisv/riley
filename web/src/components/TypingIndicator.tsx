import { CSSProperties } from 'react';

const dotStyle: CSSProperties = {
  width: 8,
  height: 8,
  borderRadius: '50%',
  backgroundColor: '#fb7185',
  display: 'inline-block',
  margin: '0 3px',
  animation: 'bounce 1.2s infinite ease-in-out',
};

export function TypingIndicator() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', padding: '8px 0' }}>
      <style>{`
        @keyframes bounce {
          0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
          40% { transform: scale(1); opacity: 1; }
        }
      `}</style>
      <span style={{ ...dotStyle, animationDelay: '0s' }} />
      <span style={{ ...dotStyle, animationDelay: '0.2s' }} />
      <span style={{ ...dotStyle, animationDelay: '0.4s' }} />
    </div>
  );
}
