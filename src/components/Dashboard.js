import React, { useState, useEffect, useCallback } from 'react';
import API_URL from '../config';
import ItemForm from './ItemForm';
import '../styles/Dashboard.css';

const CATEGORY_LABELS = {
  1: 'Motores',
  2: 'Sensores',
  3: 'Estrutural'
};

const STATUS_LABELS = {
  1: 'Disponível',
  2: 'Danificado',
  3: 'Retirado',
  4: 'Emprestado'
};

const normalizeComponent = (component, index) => {
  const pickValue = (keys) =>
    keys.reduce((value, key) => (value ?? component?.[key]), undefined);

  const id =
    pickValue(['id', 'Id', 'componentId', 'ComponentId', 'componentID', 'ComponentID']) ??
    `${pickValue(['componentName', 'ComponentName', 'name', 'Name']) || 'component'}-${index}`;

  const rawClass = pickValue(['componentClass', 'ComponentClass', 'class', 'Class']);
  const classId = Number(rawClass);
  const classLabel = Number.isFinite(classId) ? (CATEGORY_LABELS[classId] || `Categoria ${classId}`) : String(rawClass || '');

  const rawStatus = pickValue(['status', 'Status']);
  const statusId = Number(rawStatus);
  const statusLabel = Number.isFinite(statusId) ? (STATUS_LABELS[statusId] || `Status ${statusId}`) : String(rawStatus || '');

  const rawValue = pickValue(['value', 'Value', 'unitValue', 'UnitValue']);
  const value = rawValue === undefined || rawValue === null || rawValue === '' ? null : Number(rawValue);

  return {
    id,
    name: pickValue(['componentName', 'ComponentName', 'name', 'Name']) || '',
    classId: Number.isFinite(classId) ? classId : null,
    classLabel,
    statusId: Number.isFinite(statusId) ? statusId : null,
    statusLabel,
    details: pickValue(['details', 'Details', 'notes', 'Notes']) || '',
    value: Number.isFinite(value) ? value : null,
    address: pickValue(['address', 'Address', 'addressId', 'AddressId']) || '',
    quantity: Number(pickValue(['quantity', 'Quantity']) || 0)
  };
};

function Dashboard({ user, onLogout }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showItemForm, setShowItemForm] = useState(false);
  const [actionError, setActionError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const totalQuantity = items.reduce((sum, item) => sum + (item.quantity || 0), 0);
  const uniqueAddresses = new Set(items.map((item) => item.address).filter(Boolean)).size;

  // Filtrar itens baseado em busca e filtros
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredItems = items.filter((item) => {
    const searchableFields = [
      item.id,
      item.name,
      item.classLabel,
      item.statusLabel,
      item.address,
      item.details
    ];
    const matchesSearch =
      !normalizedQuery ||
      searchableFields.some((field) =>
        String(field || '').toLowerCase().includes(normalizedQuery)
      );
    return matchesSearch;
  });

  const hasActiveFilters = Boolean(normalizedQuery);

  const fetchItems = useCallback(async () => {
    setActionError('');
    setLoading(true);
    try {
      const token = localStorage.getItem('voidVssToken');
      const headers = token ? { 'Authorization': `Bearer ${token}` } : undefined;
      const response = await fetch(`${API_URL}/api/Component/getComponent`, { headers });

      if (!response.ok) {
        setActionError('Erro ao buscar componentes');
        return;
      }

      const data = await response.json();
      const rawItems = Array.isArray(data) ? data : data ? [data] : [];
      setItems(rawItems.map((item, index) => normalizeComponent(item, index)));
    } catch (error) {
      console.error('Erro ao buscar componentes:', error);
      setActionError('Erro ao buscar componentes');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const handleItemCreated = () => {
    setShowItemForm(false);
    fetchItems();
  };

  const handleClearFilters = () => {
    setSearchQuery('');
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>📦 VoidStock Dashboard</h1>
        <div className="user-info">
          <span>Bem-vindo, {user?.name}!</span>
          <button onClick={onLogout} className="btn-logout">Sair</button>
        </div>
      </header>

      <main className="dashboard-content">
        <div className="items-section">
          <section className="dashboard-summary">
            <article className="summary-card">
              <span>Total</span>
              <strong>{items.length}</strong>
            </article>
            <article className="summary-card">
              <span>Quantidade total</span>
              <strong>{totalQuantity}</strong>
            </article>
            <article className="summary-card">
              <span>Endereços únicos</span>
              <strong>{uniqueAddresses}</strong>
            </article>
          </section>

          <div className="dashboard-controls">
            <button onClick={() => setShowItemForm(!showItemForm)} className="btn-primary">
              {showItemForm ? 'Fechar formulário' : 'Cadastrar componente'}
            </button>
          </div>

          {showItemForm && (
            <ItemForm 
              onItemCreated={handleItemCreated}
              onCancel={() => setShowItemForm(false)}
            />
          )}

          <div className="search-filter-section">
            <div className="search-box">
              <input
                type="text"
                placeholder="🔍 Buscar por nome, categoria, status, endereço ou ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="search-input"
              />
            </div>
            {hasActiveFilters && (
              <div className="filter-controls">
                <button
                  type="button"
                  className="btn-clear-filters"
                  onClick={handleClearFilters}
                >
                  Limpar filtros
                </button>
              </div>
            )}
          </div>

          <div className="items-list">
            <h2>
              Componentes cadastrados
              <span className="items-count">
                {hasActiveFilters
                  ? `${filteredItems.length} de ${items.length}`
                  : items.length}
              </span>
            </h2>
            {actionError && <div className="dashboard-action-error">{actionError}</div>}
            {loading ? (
              <p>Carregando...</p>
            ) : filteredItems.length === 0 ? (
              <p className="empty-message">
                {items.length === 0
                  ? 'Nenhum item cadastrado ainda.'
                  : 'Nenhum item encontrado com estes filtros.'}
              </p>
            ) : (
              <table className="items-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Nome</th>
                    <th>Categoria</th>
                    <th>Status</th>
                    <th>Endereço</th>
                    <th>Quantidade</th>
                    <th>Valor</th>
                    <th>Detalhes</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredItems.map((item) => (
                    <tr key={item.id}>
                      <td>{item.id}</td>
                      <td>{item.name}</td>
                      <td>{item.classLabel}</td>
                      <td>{item.statusLabel || '-'}</td>
                      <td>{item.address}</td>
                      <td>{item.quantity}</td>
                      <td>
                        {Number.isFinite(item.value)
                          ? `R$ ${item.value.toFixed(2)}`
                          : '-'}
                      </td>
                      <td>{item.details || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
