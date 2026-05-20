import React, { useState, useEffect } from 'react';
import API_URL from '../config';
import ItemForm from './ItemForm';
import '../styles/Dashboard.css';

function Dashboard({ user, onLogout }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showItemForm, setShowItemForm] = useState(false);
  const [actionError, setActionError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const isCoordinator = user?.role === 'Coordenação';

  const availableCount = items.filter((item) => item.status === 'Disponível').length;
  const loanedCount = items.filter((item) => item.status === 'Emprestado').length;
  const damagedCount = items.filter((item) => item.status === 'Danificado').length;

  // Filtrar itens baseado em busca e filtros
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredItems = items.filter((item) => {
    const searchableFields = [
      item.description,
      item.serialNumber,
      item.category,
      item.location,
      item.status,
      item.notes
    ];
    const matchesSearch =
      !normalizedQuery ||
      searchableFields.some((field) =>
        String(field || '').toLowerCase().includes(normalizedQuery)
      );
    const matchesCategory = !filterCategory || item.category === filterCategory;
    const matchesStatus = !filterStatus || item.status === filterStatus;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const categories = [...new Set(items.map((item) => item.category))].sort();
  const hasActiveFilters = Boolean(normalizedQuery || filterCategory || filterStatus);

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      const token = localStorage.getItem('voidVssToken');
      const response = await fetch(`${API_URL}/item`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setItems(data);
      }
    } catch (error) {
      console.error('Erro ao buscar itens:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleItemCreated = () => {
    setShowItemForm(false);
    fetchItems();
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setFilterCategory('');
    setFilterStatus('');
  };

  const handleStatusChange = async (itemId, status) => {
    setActionError('');
    try {
      const token = localStorage.getItem('voidVssToken');
      const response = await fetch(`${API_URL}/item/${itemId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });

      if (!response.ok) {
        const data = await response.json();
        setActionError(data.error || 'Erro ao atualizar status');
        return;
      }

      fetchItems();
    } catch (error) {
      setActionError('Erro ao atualizar status do item');
    }
  };

  const handleDeleteItem = async (itemId) => {
    setActionError('');
    try {
      const token = localStorage.getItem('voidVssToken');
      const response = await fetch(`${API_URL}/item/${itemId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        if (response.status === 403) {
          setActionError('Você não tem permissão para remover itens. Apenas usuários com papel "Coordenação" podem remover.');
        } else {
          const data = await response.json();
          setActionError(data.error || 'Erro ao remover item');
        }
        return;
      }

      fetchItems();
    } catch (error) {
      setActionError('Erro ao remover item');
    }
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>📦 VoidStock Dashboard</h1>
        <div className="user-info">
          <span>Bem-vindo, {user?.name}! ({isCoordinator ? 'Coordenação' : 'Membro'})</span>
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
              <span>Disponíveis</span>
              <strong>{availableCount}</strong>
            </article>
            <article className="summary-card">
              <span>Emprestados</span>
              <strong>{loanedCount}</strong>
            </article>
            <article className="summary-card">
              <span>Danificados</span>
              <strong>{damagedCount}</strong>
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
                placeholder="🔍 Buscar por descrição, série, categoria, localização ou observações..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="search-input"
              />
            </div>
            
            <div className="filter-controls">
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="filter-select"
              >
                <option value="">Todas as categorias</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>

              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="filter-select"
              >
                <option value="">Todos os status</option>
                <option value="Disponível">Disponível</option>
                <option value="Emprestado">Emprestado</option>
                <option value="Danificado">Danificado</option>
                <option value="Arquivado">Arquivado</option>
              </select>

              {hasActiveFilters && (
                <button
                  type="button"
                  className="btn-clear-filters"
                  onClick={handleClearFilters}
                >
                  Limpar filtros
                </button>
              )}
            </div>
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
                    <th>Descrição</th>
                    <th>Série</th>
                    <th>Categoria</th>
                    <th>Localização</th>
                    <th>Valor Unitário</th>
                    <th>Status</th>
                    <th>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredItems.map((item) => (
                    <tr key={item.id}>
                      <td>{item.description}</td>
                      <td>{item.serialNumber}</td>
                      <td>{item.category}</td>
                      <td>{item.location}</td>
                      <td>R$ {parseFloat(item.unitValue).toFixed(2)}</td>
                      <td>
                        <select
                          className="status-select"
                          value={item.status}
                          onChange={(event) => handleStatusChange(item.id, event.target.value)}
                        >
                          <option value="Disponível">Disponível</option>
                          <option value="Danificado">Danificado</option>
                          <option value="Emprestado">Emprestado</option>
                          <option value="Arquivado">Arquivado</option>
                        </select>
                      </td>
                      <td>
                        {isCoordinator && (
                          <button
                            type="button"
                            className="btn-delete-item"
                            onClick={() => handleDeleteItem(item.id)}
                          >
                            Remover
                          </button>
                        )}
                        {!isCoordinator && (
                          <span className="action-info">Somente Coordenação pode remover</span>
                        )}
                      </td>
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
