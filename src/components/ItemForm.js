import React, { useState } from 'react';
import CategorySelector from './CategorySelector';
import API_URL from '../config';
import { useCategoriesFetch } from '../hooks/useCategoriesFetch';
import '../styles/ItemForm.css';

/**
 * ItemForm Component
 * 
 * Formulário responsivo para criação de novos itens de patrimônio.
 * Integra CategorySelector para seleção de categoria.
 * Inclui validação visual, feedback de sucesso/erro e loading states.
 */
function ItemForm({ onItemCreated, onCancel }) {
  const [formData, setFormData] = useState({
    description: '',
    serialNumber: '',
    categoryId: null,
    quantity: 1,
    location: '',
    status: 'Disponível',
    unitValue: 0,
    entryDate: new Date().toISOString().split('T')[0],
    notes: ''
  });

  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const { categories, loading: categoriesLoading, error: categoriesError } = useCategoriesFetch();
  const selectedCategory = categories.find(
    (category) => String(category.id) === String(formData.categoryId)
  );

  const statusOptions = ['Disponível', 'Danificado', 'Emprestado', 'Arquivado'];

  // Validação do formulário
  const validateForm = () => {
    const newErrors = {};

    if (!formData.description.trim()) {
      newErrors.description = 'Descrição é obrigatória';
    }

    if (!formData.serialNumber.trim()) {
      newErrors.serialNumber = 'Número de série é obrigatório';
    }

    if (!formData.categoryId) {
      newErrors.categoryId = 'Categoria é obrigatória';
    }

    if (formData.quantity < 1) {
      newErrors.quantity = 'Quantidade deve ser maior que 0';
    }

    if (!formData.location.trim()) {
      newErrors.location = 'Localização é obrigatória';
    }

    if (formData.unitValue < 0) {
      newErrors.unitValue = 'Valor unitário não pode ser negativo';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Limpar erro do campo quando usuário começa a digitar
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  // Handle number input
  const handleNumberChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: parseFloat(value) || 0
    }));
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  // Handle category change
  const handleCategoryChange = (categoryId) => {
    setFormData(prev => ({
      ...prev,
      categoryId
    }));
    if (errors.categoryId) {
      setErrors(prev => ({
        ...prev,
        categoryId: ''
      }));
    }
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      setSuccessMessage('');

      const token = localStorage.getItem('voidVssToken');
      const response = await fetch(`${API_URL}/item`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          description: formData.description.trim(),
          serialNumber: formData.serialNumber.trim(),
          category: selectedCategory?.name || '',
          quantity: formData.quantity,
          location: formData.location.trim(),
          status: formData.status,
          unitValue: formData.unitValue,
          entryDate: formData.entryDate,
          notes: formData.notes.trim()
        })
      });

      if (response.ok) {
        const createdItem = await response.json();
        setSuccessMessage('✓ Item criado com sucesso!');
        
        // Reset form
        setFormData({
          description: '',
          serialNumber: '',
          categoryId: null,
          quantity: 1,
          location: '',
          status: 'Disponível',
          unitValue: 0,
          entryDate: new Date().toISOString().split('T')[0],
          notes: ''
        });
        setErrors({});

        // Callback
        if (onItemCreated) {
          setTimeout(() => onItemCreated(createdItem), 1000);
        }
      } else {
        const errorData = await response.json();
        setErrors({ form: errorData.error || 'Erro ao criar item' });
      }
    } catch (error) {
      console.error('Erro:', error);
      setErrors({ form: 'Erro ao conectar com o servidor' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="item-form-container">
      <div className="item-form-card">
        <h2>Cadastrar novo componente</h2>
        <p className="item-form-subtitle">
          Preencha os dados para registrar o componente no estoque do Void.
        </p>

        {/* Success Message */}
        {successMessage && (
          <div className="alert alert-success" role="alert">
            {successMessage}
          </div>
        )}

        {/* Form Error */}
        {errors.form && (
          <div className="alert alert-error" role="alert">
            {errors.form}
          </div>
        )}

        <form onSubmit={handleSubmit} className="item-form">
          <section className="item-form-section">
            <h3>Informações principais</h3>
            <div className={`form-group ${errors.description ? 'error' : ''}`}>
              <label htmlFor="description" className="required">
                Descrição do componente
              </label>
              <input
                type="text"
                id="description"
                name="description"
                placeholder="Ex: Motor elétrico 110V"
                value={formData.description}
                onChange={handleChange}
                disabled={loading}
              />
              {errors.description && (
                <span className="error-message">{errors.description}</span>
              )}
            </div>

            <div className={`form-group ${errors.serialNumber ? 'error' : ''}`}>
              <label htmlFor="serialNumber" className="required">
                Número de série
              </label>
              <input
                type="text"
                id="serialNumber"
                name="serialNumber"
                placeholder="Ex: SN-2026-001"
                value={formData.serialNumber}
                onChange={handleChange}
                disabled={loading}
              />
              {errors.serialNumber && (
                <span className="error-message">{errors.serialNumber}</span>
              )}
            </div>
          </section>

          <section className="item-form-section">
            <h3>Categoria</h3>
            <div className={`form-group ${errors.categoryId ? 'error' : ''}`}>
              <CategorySelector
                categories={categories}
                loading={categoriesLoading}
                error={errors.categoryId || categoriesError}
                value={formData.categoryId}
                onChange={handleCategoryChange}
                required={true}
                disabled={loading || categoriesLoading}
              />
            </div>
          </section>

          <section className="item-form-section">
            <h3>Estoque e localização</h3>
            <div className="form-row">
              <div className={`form-group ${errors.quantity ? 'error' : ''}`}>
                <label htmlFor="quantity" className="required">
                  Quantidade
                </label>
                <input
                  type="number"
                  id="quantity"
                  name="quantity"
                  min="1"
                  value={formData.quantity}
                  onChange={handleNumberChange}
                  disabled={loading}
                />
                {errors.quantity && (
                  <span className="error-message">{errors.quantity}</span>
                )}
              </div>

              <div className={`form-group ${errors.unitValue ? 'error' : ''}`}>
                <label htmlFor="unitValue">Valor unitário (R$)</label>
                <input
                  type="number"
                  id="unitValue"
                  name="unitValue"
                  min="0"
                  step="0.01"
                  value={formData.unitValue}
                  onChange={handleNumberChange}
                  disabled={loading}
                />
                {errors.unitValue && (
                  <span className="error-message">{errors.unitValue}</span>
                )}
              </div>
            </div>

            <div className={`form-group ${errors.location ? 'error' : ''}`}>
              <label htmlFor="location" className="required">
                Localização (P-C-G)
              </label>
              <input
                type="text"
                id="location"
                name="location"
                placeholder="Ex: P1-C5-G3 (Prateleira-Caixa-Gaveta)"
                value={formData.location}
                onChange={handleChange}
                disabled={loading}
              />
              <span className="form-hint">
                Formato obrigatório: Prateleira-Caixa-Gaveta (ex: P1-C5-G3)
              </span>
              {errors.location && (
                <span className="error-message">{errors.location}</span>
              )}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="status">Status</label>
                <select
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  disabled={loading}
                >
                  {statusOptions.map(status => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="entryDate">Data de entrada</label>
                <input
                  type="date"
                  id="entryDate"
                  name="entryDate"
                  value={formData.entryDate}
                  onChange={handleChange}
                  disabled={loading}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="notes">Observações</label>
              <textarea
                id="notes"
                name="notes"
                placeholder="Adicione observações sobre o item (opcional)"
                value={formData.notes}
                onChange={handleChange}
                rows="3"
                disabled={loading}
              />
            </div>
          </section>

          <div className="form-buttons">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? 'Criando...' : 'Salvar componente'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onCancel}
              disabled={loading}
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ItemForm;
