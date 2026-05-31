import React from 'react';
import { Phone, ExternalLink } from 'lucide-react';

const HelplineBanner: React.FC = () => {
  return (
    <div className="bg-red-700 text-white py-3 px-4">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-center gap-3 text-center sm:text-left">
        <div className="flex items-center gap-2 font-bold text-lg">
          <Phone size={20} className="animate-pulse" />
          <span>1930</span>
        </div>
        <div className="text-sm">
          <span className="font-semibold">Cybercrime Helpline</span>
          <span className="text-red-200 ml-2">— Free • Available 24/7 • Report any cyber fraud</span>
        </div>
        <a
          href="https://cybercrime.gov.in"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 bg-red-900 hover:bg-red-800 text-white text-sm px-3 py-1 rounded-full transition-colors ml-auto"
        >
          cybercrime.gov.in <ExternalLink size={12} />
        </a>
      </div>
    </div>
  );
};

export default HelplineBanner;
