import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShieldCheck, BarChart3, BookOpen, Phone } from 'lucide-react';

const Navbar: React.FC = () => {
  const location = useLocation();

  const navLinks = [
    { to: '/', label: 'Home', icon: ShieldCheck },
    { to: '/dashboard', label: 'Dashboard', icon: BarChart3 },
    { to: '/awareness', label: 'Awareness', icon: BookOpen },
  ];

  return (
    <nav className="bg-gray-900 border-b border-gray-700 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <ShieldCheck className="text-blue-400" size={28} />
          <span className="text-white font-bold text-xl tracking-tight">
            Scam<span className="text-blue-400">Shield</span>
          </span>
        </Link>

        <div className="flex items-center gap-1 md:gap-2">
          {navLinks.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                location.pathname === to
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-300 hover:text-white hover:bg-gray-700'
              }`}
            >
              <Icon size={16} />
              <span className="hidden md:inline">{label}</span>
            </Link>
          ))}

          <a
            href="tel:1930"
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-bold bg-red-600 hover:bg-red-700 text-white transition-all ml-2"
          >
            <Phone size={14} />
            <span>1930</span>
          </a>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
