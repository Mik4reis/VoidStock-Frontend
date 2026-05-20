import React, { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import { signOutSupabase, syncSupabaseSession } from './services/supabaseAuthService';
import './styles/components.css';
import './styles/App.css';
import './styles/LandingPage.css';
import './styles/AuthForms.css';

function App() {
  const [currentPage, setCurrentPage] = useState('landing');
  const [user, setUser] = useState(null);

  useEffect(() => {
    const restoreSession = async () => {
      const savedToken = localStorage.getItem('voidVssToken');
      const savedUser = localStorage.getItem('voidVssUser');

      if (savedToken && savedUser) {
        setUser(JSON.parse(savedUser));
        setCurrentPage('dashboard');
        return;
      }

      try {
        const data = await syncSupabaseSession();
        if (data) {
          const nextUser = {
            token: data.token,
            ...data.user
          };
          setUser(nextUser);
          localStorage.setItem('voidVssToken', nextUser.token);
          localStorage.setItem('voidVssUser', JSON.stringify(nextUser));
          setCurrentPage('dashboard');
        }
      } catch (error) {
        console.warn('Não foi possível restaurar sessão Supabase:', error);
      }
    };

    restoreSession();
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem('voidVssToken', userData.token);
    localStorage.setItem('voidVssUser', JSON.stringify(userData));
    setCurrentPage('dashboard');
  };

  const handleLogout = async () => {
    try {
      await signOutSupabase();
    } catch (error) {
      console.warn('Erro ao encerrar sessão Supabase:', error);
    }
    setUser(null);
    localStorage.removeItem('voidVssToken');
    localStorage.removeItem('voidVssUser');
    setCurrentPage('login');
  };

  const handleRegisterSuccess = () => {
    setCurrentPage('login');
  };

  return (
    <div className={`app ${currentPage === 'dashboard' ? 'app--dashboard' : 'app--auth'}`}>
      {currentPage === 'landing' && (
        <LandingPage
          onLoginClick={() => setCurrentPage('login')}
          onRegisterClick={() => setCurrentPage('register')}
        />
      )}
      {currentPage === 'login' && (
        <Login 
          onLogin={handleLogin}
          onSwitchToRegister={() => setCurrentPage('register')}
          onBackToLanding={() => setCurrentPage('landing')}
        />
      )}
      {currentPage === 'register' && (
        <Register 
          onRegisterSuccess={handleRegisterSuccess}
          onSwitchToLogin={() => setCurrentPage('login')}
          onBackToLanding={() => setCurrentPage('landing')}
        />
      )}
      {currentPage === 'dashboard' && user && (
        <Dashboard 
          user={user}
          onLogout={handleLogout}
        />
      )}
    </div>
  );
}

export default App;
