import React from 'react';

interface MessageHighlightProps {
  message: string;
  keywords: string[];
}

const MessageHighlight: React.FC<MessageHighlightProps> = ({ message, keywords }) => {
  if (!keywords.length) {
    return (
      <div className="bg-gray-800 rounded-xl p-4 text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">
        {message}
      </div>
    );
  }

  // Build regex from all keywords
  const escaped = keywords.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = message.split(regex);

  return (
    <div className="bg-gray-800 rounded-xl p-4 text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">
      {parts.map((part, i) => {
        const isKeyword = keywords.some(k => k.toLowerCase() === part.toLowerCase());
        return isKeyword ? (
          <mark key={i} className="bg-red-500/30 text-red-300 border-b border-red-500 px-0.5 rounded not-italic font-semibold">
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        );
      })}
    </div>
  );
};

export default MessageHighlight;
