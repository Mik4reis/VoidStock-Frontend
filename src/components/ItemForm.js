import React, { useState } from 'react';
import API_URL from '../config';
import '../styles/ItemForm.css';

const COMPONENT_CATEGORIES = [
  { value: 1, label: 'Motores' },
  { value: 2, label: 'Sensores' },
  { value: 3, label: 'Estrutural' }
];

const STATUS_OPTIONS = [
  { value: 1, label: 'Disponível' },
  { value: 2, label: 'Danificado' },
  { value: 3, label: 'Retirado' },
  { value: 4, label: 'Emprestado' }
];

/**
 * ItemForm Component
 * 
 * Formulário responsivo para criação de novos componentes.
 * Inclui validação visual, feedback de sucesso/erro e loading states.
 */
function ItemForm({ onItemCreated, onCancel }) {
  const [formData, setFormData] = useState({
    componentName: '',
    componentClass: '',
    status: 1,
    details: '',
    value: '',
    addressId: '',
    quantity: 1
  });

  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);

  // Validação do formulário
  const validateForm = () => {
    const newErrors = {};

    if (!formData.componentName.trim()) {
      newErrors.componentName = 'Nome é obrigatório';
    }

    const classValue = Number(formData.componentClass);
    if (!classValue || classValue < 1) {
      newErrors.componentClass = 'Categoria é obrigatória';
    }

    const statusValue = Number(formData.status);
    if (!statusValue || statusValue < 1) {
      newErrors.status = 'Status é obrigatório';
    }

    const addressValue = Number(formData.addressId);
    if (!addressValue || addressValue < 1) {
      newErrors.addressId = 'Endereço é obrigatório';
    }

    const quantityValue = Number(formData.quantity);
    if (!quantityValue || quantityValue < 1) {
      newErrors.quantity = 'Quantidade deve ser maior que 0';
    }

    const valueNumber = formData.value === '' ? null : Number(formData.value);
    if (valueNumber !== null && (Number.isNaN(valueNumber) || valueNumber < 0)) {
      newErrors.value = 'Valor não pode ser negativo';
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
    const parsedValue = value === '' ? '' : Number(value);
    setFormData(prev => ({
      ...prev,
      [name]: Number.isNaN(parsedValue) ? '' : parsedValue
    }));
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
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

      const addressValue = Number(formData.addressId);
      const quantityValue = Number(formData.quantity);
      const classValue = Number(formData.componentClass);
      const statusValue = Number(formData.status);
      const params = new URLSearchParams();
      params.set('ComponentName', formData.componentName.trim());
      params.set('ComponentClass', String(classValue));
      params.set('Status', String(statusValue));
      params.set('Address', String(addressValue));
      params.set('Quantity', String(quantityValue));
      if (formData.details.trim()) {
        params.set('Details', formData.details.trim());
      }
      if (formData.value !== '') {
        params.set('Value', String(Number(formData.value)));
      }
      const token = localStorage.getItem('voidVssToken');
      const headers = token ? { 'Authorization': `Bearer ${token}` } : undefined;
      const response = await fetch(`${API_URL}/api/Component/insertComponent?${params.toString()}`, {
        method: 'POST',
        headers
      });

      if (response.ok) {
        const contentType = response.headers.get('content-type') || '';
        const createdItem = contentType.includes('application/json')
          ? await response.json()
          : null;
        setSuccessMessage('✓ Componente criado com sucesso!');
        
        // Reset form
        setFormData({
          componentName: '',
          componentClass: '',
          status: 1,
          details: '',
          value: '',
          addressId: '',
          quantity: 1
        });
        setErrors({});

        // Callback
        if (onItemCreated) {
          setTimeout(() => onItemCreated(createdItem), 1000);
        }
      } else {
        const contentType = response.headers.get('content-type') || '';
        let errorMessage = 'Erro ao criar componente';
        if (contentType.includes('application/json')) {
          const errorData = await response.json();
          errorMessage = errorData.error || errorMessage;
        } else {
          const errorText = await response.text();
          if (errorText) {
            errorMessage = errorText;
          }
        }
        setErrors({ form: errorMessage });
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
            <div className={`form-group ${errors.componentName ? 'error' : ''}`}>
              <label htmlFor="componentName" className="required">
                Nome do componente
              </label>
              <input
                type="text"
                id="componentName"
                name="componentName"
                placeholder="Ex: Motor elétrico"
                value={formData.componentName}
                onChange={handleChange}
                disabled={loading}
              />
              {errors.componentName && (
                <span className="error-message">{errors.componentName}</span>
              )}
            </div>

            <div className={`form-group ${errors.componentClass ? 'error' : ''}`}>
              <label htmlFor="componentClass" className="required">
                Categoria do componente
              </label>
              <select
                id="componentClass"
                name="componentClass"
                value={formData.componentClass || ''}
                onChange={handleNumberChange}
                disabled={loading}
              >
                <option value="">Selecione uma categoria</option>
                {COMPONENT_CATEGORIES.map((category) => (
                  <option key={category.value} value={category.value}>
                    {category.label}
                  </option>
                ))}
              </select>
              {errors.componentClass && (
                <span className="error-message">{errors.componentClass}</span>
              )}
            </div>
          </section>

          <section className="item-form-section">
            <h3>Status e detalhes</h3>
            <div className="form-row">
              <div className={`form-group ${errors.status ? 'error' : ''}`}>
                <label htmlFor="status" className="required">
                  Status
                </label>
                <select
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={handleNumberChange}
                  disabled={loading}
                >
                  {STATUS_OPTIONS.map((status) => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </select>
                {errors.status && (
                  <span className="error-message">{errors.status}</span>
                )}
              </div>

              <div className={`form-group ${errors.value ? 'error' : ''}`}>
                <label htmlFor="value">Valor (R$)</label>
                <input
                  type="number"
                  id="value"
                  name="value"
                  min="0"
                  step="0.01"
                  value={formData.value}
                  onChange={handleNumberChange}
                  disabled={loading}
                />
                {errors.value && (
                  <span className="error-message">{errors.value}</span>
                )}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="details">Detalhes</label>
              <textarea
                id="details"
                name="details"
                placeholder="Observações sobre o componente (opcional)"
                value={formData.details}
                onChange={handleChange}
                rows="3"
                disabled={loading}
              />
            </div>
          </section>

          <section className="item-form-section">
            <h3>Endereço e quantidade</h3>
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

              <div className={`form-group ${errors.addressId ? 'error' : ''}`}>
                <label htmlFor="addressId" className="required">
                  Endereço (ID)
                </label>
                <input
                  type="number"
                  id="addressId"
                  name="addressId"
                  min="1"
                  step="1"
                  value={formData.addressId}
                  onChange={handleNumberChange}
                  disabled={loading}
                />
                {errors.addressId && (
                  <span className="error-message">{errors.addressId}</span>
                )}
              </div>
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
