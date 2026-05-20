import React, { useState } from 'react';
import { signInWithSupabase } from '../services/supabaseAuthService';

function Login({ onLogin, onSwitchToRegister, onBackToLanding }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await signInWithSupabase(email, password);

      onLogin({
        token: data.token,
        ...data.user
      });
    } catch (err) {
      setError(err.message || 'Erro ao conectar com o servidor');
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-card">
        <button type="button" className="auth-back-link" onClick={onBackToLanding}>
          ← Voltar
        </button>
        <h1 className="auth-title">Entrar</h1>
        <p className="auth-subtitle">Acesse sua conta no VoidStock</p>

        {error && <div className="auth-alert auth-alert--error">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="auth-form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="seu.email@facens.br"
            />
          </div>

          <div className="auth-form-group">
            <label htmlFor="password">Senha</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Digite sua senha"
            />
          </div>

          <button 
            type="submit" 
            className="auth-submit"
            disabled={loading}
          >
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <div className="auth-switch">
          Não tem conta?
          <button type="button" onClick={onSwitchToRegister}>
            Registrar
          </button>
        </div>
      </div>
    </main>
  );
}

export default Login;
