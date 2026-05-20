import React, { useState } from 'react';
import '../styles/CategorySelector.css';

/**
 * CategorySelector Component
 * 
 * Pure UI component for selecting categories.
 * Responsibility: Render UI only. Data fetching handled by parent.
 * 
 * Props:
 * - categories: Array of category objects
 * - loading: Whether data is loading
 * - error: Error message to display
 * - value: Selected category ID
 * - onChange: Callback when category is selected
 * - required: Whether category selection is mandatory
 * - disabled: Disable interactions
 * - viewMode: 'cards' | 'dropdown' (default: 'cards')
 * - showEmoji: Whether to show emoji icons (default: true)
 */
function CategorySelector({ 
  categories = [],
  loading = false,
  error = null,
  value, 
  onChange, 
  required = false, 
  disabled = false,
  viewMode: initialViewMode = 'cards',
  showEmoji = true
}) {
  const [viewMode, setViewMode] = useState(initialViewMode);

  const toggleViewMode = () => {
    setViewMode(viewMode === 'cards' ? 'dropdown' : 'cards');
  };

  const selectedCategory = categories.find((cat) => String(cat.id) === String(value));

  if (loading) {
    return (
      <div className="category-selector">
        <div className="category-loading" role="status" aria-live="polite">
          <div className="category-loading-spinner" aria-hidden="true"></div>
          <span>Carregando categorias...</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`category-selector ${error ? 'error' : ''} ${value ? 'success' : ''}`}>
      <label className={`category-selector-label ${required ? 'required' : ''}`}>
        Categoria do Item
        <span className="category-sr-hint">
          {required ? 'Campo obrigatório.' : ''} 
          Selecione uma categoria usando os cards abaixo ou o dropdown.
        </span>
      </label>

      {error && (
        <div className="category-error" role="alert">
          <div className="category-error-icon">⚠️</div>
          <div className="category-error-content">
            <p className="category-error-message">Atenção</p>
            <p className="category-error-hint">{error}</p>
          </div>
        </div>
      )}

      {categories.length > 0 && (
        <div className="category-view-toggle">
          <span>Visualização:</span>
          <button
            type="button"
            className={`category-view-toggle-btn ${viewMode === 'cards' ? 'active' : ''}`}
            onClick={toggleViewMode}
            aria-pressed={viewMode === 'cards'}
          >
            📋 Cards
          </button>
          <span>/</span>
          <button
            type="button"
            className={`category-view-toggle-btn ${viewMode === 'dropdown' ? 'active' : ''}`}
            onClick={toggleViewMode}
            aria-pressed={viewMode === 'dropdown'}
          >
            ⬇️ Lista
          </button>
        </div>
      )}

      {viewMode === 'cards' && (
        <>
          {categories.length > 0 ? (
            <div className="category-cards" role="radiogroup" aria-label="Selecione uma categoria">
              {categories.map((category) => (
                <div
                  key={category.id}
                  className={`category-card ${value === category.id ? 'selected' : ''}`}
                  role="radio"
                  aria-checked={value === category.id}
                  tabIndex={disabled ? -1 : 0}
                  onClick={() => !disabled && onChange(category.id)}
                  onKeyPress={(e) => {
                    if ((e.key === 'Enter' || e.key === ' ') && !disabled) {
                      e.preventDefault();
                      onChange(category.id);
                    }
                  }}
                  aria-label={`${category.name}. ${category.description}`}
                  title={category.description}
                >
                  <div className="category-card-icon" aria-hidden="true">
                    {showEmoji && category.emoji ? category.emoji : '📦'}
                  </div>
                  <div className="category-card-content">
                    <h3 className="category-card-name">{category.name}</h3>
                    <p className="category-card-description">{category.description}</p>
                  </div>
                  <div className="category-card-check" aria-hidden="true">✓</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="category-empty" role="status">
              <div className="category-empty-icon">📦</div>
              <h3 className="category-empty-title">Nenhuma categoria disponível</h3>
              <p className="category-empty-text">Tente novamente ou contate o administrador</p>
            </div>
          )}
        </>
      )}

      {viewMode === 'dropdown' && (
        <select
          className={`category-dropdown ${error ? 'error' : ''}`}
          value={value || ''}
          onChange={(e) => onChange(parseInt(e.target.value) || null)}
          disabled={disabled || loading}
          aria-label="Selecione uma categoria"
          aria-required={required}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? 'category-error' : undefined}
        >
          <option value="">-- Selecione uma categoria --</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {showEmoji && category.emoji ? `${category.emoji} ` : ''}{category.name}
            </option>
          ))}
        </select>
      )}

      {error && (
        <div className="category-validation-message" id="category-error" role="alert">
          <span className="category-validation-icon">✗</span>
          <span>{error}</span>
        </div>
      )}

      {value && !error && (
        <div className="category-success-message" role="status">
          <span className="category-validation-icon">✓</span>
          <span>
            Categoria <strong>{selectedCategory?.name}</strong> selecionada
          </span>
        </div>
      )}

      {!value && required && !error && (
        <div className="category-validation-message">
          <span className="category-validation-icon">ℹ️</span>
          <span>Selecione uma categoria para continuar</span>
        </div>
      )}
    </div>
  );
}

export default CategorySelector;
