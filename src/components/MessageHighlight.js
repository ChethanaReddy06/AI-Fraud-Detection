import React from 'react';

export default function MessageHighlight({ message, keywords }) {
  if (!keywords || keywords.length === 0) {
    return <p style={{ lineHeight: 1.8, color: '#cbd5e1' }}>{message}</p>;
  }

  // Escape special regex chars in keywords
  const escaped = keywords.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = message.split(regex);

  return (
    <p style={{ lineHeight: 1.8, color: '#cbd5e1', fontSize: 15 }}>
      {parts.map((part, i) =>
        regex.test(part) ? (
          <mark key={i} style={{
            background: 'rgba(239,68,68,0.25)', color: '#fca5a5',
            borderRadius: 4, padding: '1px 4px', fontWeight: 600,
            border: '1px solid rgba(239,68,68,0.4)',
          }}>{part}</mark>
        ) : part
      )}
    </p>
  );
}
