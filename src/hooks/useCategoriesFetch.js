import { useState, useEffect, useCallback } from 'react';
import categoryService from '../services/categoryService';

/**
 * Hook customizado para fetch e cache de categorias
 * Encapsula toda lógica de chamada à API, cache e fallback
 * 
 * @returns {Object} { categories, loading, error }
 */
export function useCategoriesFetch() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const data = await categoryService.getCategories();
      setCategories(data || []);
    } catch (err) {
      console.error('Erro ao buscar categorias:', err);
      setError('Não foi possível carregar as categorias.');
      setCategories(categoryService.getDefaultCategories());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  return { categories, loading, error };
}
