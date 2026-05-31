import React from 'react';
import { SCAM_EXAMPLES } from '../lib/scamExamples';

interface ExampleMessagesProps {
  onSelect: (message: string) => void;
}

const ExampleMessages: React.FC<ExampleMessagesProps> = ({ onSelect }) => {
  return (
    <div className="mt-4">
      <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider">Quick Demo — Try these examples:</p>
      <div className="flex flex-wrap gap-2">
        {SCAM_EXAMPLES.map((example, i) => (
          <button
            key={i}
            onClick={() => onSelect(example.message)}
            className="text-xs px-3 py-1.5 rounded-full border border-gray-600 text-gray-300 hover:border-blue-500 hover:text-blue-400 transition-colors"
          >
            {example.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default ExampleMessages;
