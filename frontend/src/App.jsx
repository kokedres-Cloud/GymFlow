import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import Navbar from './Navbar';
import AuthModal from './AuthModal';
import GymBroChat from './GymBroChat';
import ExerciseCatalog from './ExerciseCatalog';
import RoutineManager from './RoutineManager';
import ProgressTracker from './ProgressTracker';
import './App.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function App() {
  const [activeTab, setActiveTab] = useState('chat');
  const [user, setUser] = useState(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [pendingPrompt, setPendingPrompt] = useState('');
  const [apiOnline, setApiOnline] = useState(false);
  const [toast, setToast] = useState('');

  const notify = useCallback((message) => {
    setToast(message);
    window.setTimeout(() => setToast(''), 3500);
  }, []);

  useEffect(() => {
    let active = true;
    const token = localStorage.getItem('gymflow_token');
    const checkHealth = async () => {
      try {
        await axios.get(`${API_URL}/api/health`, { timeout: 5000 });
        if (active) setApiOnline(true);
      } catch {
        if (active) setApiOnline(false);
      }
    };
    const restoreSession = async () => {
      if (!token) return;
      try {
        const { data } = await axios.get(`${API_URL}/api/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (active) {
          setUser(data.user);
          localStorage.setItem('gymflow_user', JSON.stringify(data.user));
        }
      } catch (error) {
        if (error.response?.status === 401) {
          localStorage.removeItem('gymflow_token');
          localStorage.removeItem('gymflow_user');
        }
      }
    };
    checkHealth();
    const healthInterval = window.setInterval(checkHealth, 30000);
    restoreSession();
    return () => {
      active = false;
      window.clearInterval(healthInterval);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('gymflow_token');
    localStorage.removeItem('gymflow_user');
    setUser(null);
    notify('Sesión cerrada.');
  };

  const handleAskGymbro = (promptText) => {
    setPendingPrompt(promptText);
    setActiveTab('chat');
  };

  return (
    <div className="gymflow-app">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        user={user}
        apiOnline={apiOnline}
        onOpenAuth={() => setIsAuthOpen(true)}
        onLogout={handleLogout}
      />
      <main className="gymflow-main">
        {activeTab === 'chat' && (
          <GymBroChat
            initialPrompt={pendingPrompt}
            onClearInitialPrompt={() => setPendingPrompt('')}
          />
        )}
        {activeTab === 'exercises' && (
          <ExerciseCatalog user={user} onAskGymbro={handleAskGymbro} onNotify={notify} />
        )}
        {activeTab === 'routines' && (
          <RoutineManager
            user={user}
            onOpenAuth={() => setIsAuthOpen(true)}
            onAskGymbro={handleAskGymbro}
            onNotify={notify}
          />
        )}
        {activeTab === 'progress' && (
          <ProgressTracker user={user} onOpenAuth={() => setIsAuthOpen(true)} onNotify={notify} />
        )}
      </main>
      <footer className="app-footer">
        <span className={`connection-status ${apiOnline ? 'online' : ''}`}>
          <i /> {apiOnline ? 'API Online' : 'Conectando...'}
        </span>
        <span>GymFlow · Entrena con propósito</span>
      </footer>
      {toast && <div className="toast-message" role="status">{toast}</div>}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onAuthSuccess={(userData) => {
          setUser(userData);
          notify(userData.rolSolicitado
            ? 'Cuenta creada. El perfil profesional queda pendiente de verificación.'
            : 'Sesión iniciada correctamente.');
        }}
      />
    </div>
  );
}

export default App;
