import React, { useState } from 'react';
import { signUpWithSupabase } from '../services/supabaseAuthService';

function Register({ onRegisterSuccess, onSwitchToLogin, onBackToLanding }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('Membro');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setSuccess('');

    if (password !== confirmPassword) {
      setErrors({ confirmPassword: 'As senhas não conferem' });
      return;
    }

    setLoading(true);

    try {
      const data = await signUpWithSupabase({ name, email, password, role });

      if (!data.session) {
        setSuccess('Cadastro realizado! Confirme seu email para continuar.');
        setLoading(false);
        return;
      }

      setSuccess('Cadastro realizado com sucesso! Redirecionando para login...');
      setTimeout(() => {
        onRegisterSuccess();
      }, 2000);
    } catch (err) {
      setErrors({ general: err.message || 'Erro ao conectar com o servidor' });
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-card auth-card--wide">
        <button type="button" className="auth-back-link" onClick={onBackToLanding}>
          ← Voltar
        </button>
        <h1 className="auth-title">Criar conta</h1>
        <p className="auth-subtitle">Cadastre-se para começar a gerenciar o estoque</p>

        {success && <div className="auth-alert auth-alert--success">{success}</div>}

        {errors.general && <div className="auth-alert auth-alert--error">{errors.general}</div>}

        <form onSubmit={handleSubmit} className="auth-form auth-form--grid">
          <div className="auth-form-group">
            <label htmlFor="name">Nome</label>
            <input
              type="text"
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="Seu nome completo"
            />
            {errors.name && <div className="error-message">{errors.name}</div>}
          </div>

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
            {errors.email && <div className="error-message">{errors.email}</div>}
          </div>

          <div className="auth-form-group">
            <label htmlFor="role">Perfil</label>
            <select
              id="role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              required
            >
              <option value="Membro">Membro</option>
              <option value="Coordenação">Coordenação</option>
            </select>
          </div>

          <div className="auth-form-group">
            <label htmlFor="password">Senha</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Mínimo 6 caracteres"
            />
            {errors.password && <div className="error-message">{errors.password}</div>}
          </div>

          <div className="auth-form-group">
            <label htmlFor="confirmPassword">Confirmar Senha</label>
            <input
              type="password"
              id="confirmPassword"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              placeholder="Confirme sua senha"
            />
            {errors.confirmPassword && <div className="error-message">{errors.confirmPassword}</div>}
          </div>

          <button 
            type="submit" 
            className="auth-submit auth-submit--full"
            disabled={loading}
          >
            {loading ? 'Cadastrando...' : 'Cadastrar'}
          </button>
        </form>

        <div className="auth-switch">
          Já tem conta?
          <button type="button" onClick={onSwitchToLogin}>
            Login
          </button>
        </div>
      </div>
    </main>
  );
}

export default Register;
