import React from 'react';

function LandingPage({ onLoginClick, onRegisterClick }) {
  return (
    <main className="landing">
      <header className="landing-header">
        <div className="landing-brand">VoidStock</div>
        <div className="landing-auth-actions">
          <button type="button" className="landing-icon-btn" onClick={onLoginClick} aria-label="Abrir login">
            👤
          </button>
          <button type="button" className="landing-text-btn" onClick={onRegisterClick}>
            Registrar
          </button>
        </div>
      </header>

      <section className="landing-hero-shell">
        <div className="landing-hero">
          <span className="landing-badge">Void VSS</span>
          <h1>Gestão de componentes do Void com uma experiência totalmente nova.</h1>
          <p>
            Controle estoque, status e localização em um painel moderno, limpo e rápido para uso diário da equipe.
          </p>
          <div className="landing-cta">
            <button type="button" className="landing-primary-btn" onClick={onLoginClick}>
              Fazer login
            </button>
            <button type="button" className="landing-secondary-btn" onClick={onRegisterClick}>
              Criar conta
            </button>
          </div>
        </div>

        <div className="landing-feature-panel">
          <article className="landing-feature-card">
            <h3>Visão unificada</h3>
            <p>Itens, categorias e status no mesmo fluxo operacional.</p>
          </article>
          <article className="landing-feature-card">
            <h3>Cadastro ágil</h3>
            <p>Formulários otimizados para desktop com responsividade nativa.</p>
          </article>
          <article className="landing-feature-card">
            <h3>Escalável</h3>
            <p>Estrutura pronta para evolução de recursos e expansão mobile.</p>
          </article>
        </div>
      </section>
    </main>
  );
}

export default LandingPage;
