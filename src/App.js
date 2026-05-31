import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './lib/firebase';

// Pages
import GetStartedPage from './pages/GetstartedPage';
import LoginPage      from './pages/LoginPage';
import HomePage       from './pages/HomePage';
import AnalyzePage    from './pages/AnalyzePage';
import DashboardPage  from './pages/DashboardPage';
import AwarenessPage  from './pages/AwarenessPage';
import VoicePage      from './pages/VoicePage';

/* ─── Protected route wrapper ─── */
function ProtectedRoute({ children }) {
  const [state, setState] = React.useState('loading');

  React.useEffect(() => {
    const unsub = onAuthStateChanged(auth, user => {
      setState(user ? 'auth' : 'unauth');
    });
    return unsub;
  }, []);

  if (state === 'loading') {
    return (
      <div style={{
        minHeight: '100vh', background: '#060C16',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <div style={{
          width: 36, height: 36, borderRadius: '50%',
          border: '3px solid rgba(20,255,180,0.15)',
          borderTopColor: '#14FFB4',
          animation: 'spin 0.8s linear infinite',
        }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return state === 'auth' ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/"      element={<GetStartedPage />} />
        <Route path="/login" element={<LoginPage />} />

        {/* Protected */}
        <Route path="/home"      element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
        <Route path="/analyze"   element={<ProtectedRoute><AnalyzePage /></ProtectedRoute>} />
        <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
        <Route path="/awareness" element={<ProtectedRoute><AwarenessPage /></ProtectedRoute>} />
        <Route path="/voice"     element={<ProtectedRoute><VoicePage /></ProtectedRoute>} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}