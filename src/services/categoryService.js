import API_URL from '../config';

/**
 * Category Service
 * 
 * Centralized service for handling category API calls and caching
 * Handles authentication, error management, and fallback to default categories
 */

const CACHE_KEY = 'voidstock_categories_cache';
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

class CategoryService {
  constructor() {
    this.cache = null;
    this.cacheTime = null;
    this.defaultCategories = [
      {
        id: 1,
        name: 'Motores',
        description: 'Motores e acionadores elétricos',
        createdAt: new Date().toISOString()
      },
      {
        id: 2,
        name: 'Sensores',
        description: 'Sensores e detectores',
        createdAt: new Date().toISOString()
      },
      {
        id: 3,
        name: 'Estrutural',
        description: 'Estruturas, frames e suportes',
        createdAt: new Date().toISOString()
      }
    ];
  }

  /**
   * Get all categories
   * Attempts to fetch from API, falls back to cache, then default categories
   * 
   * @returns {Promise<Array>} Array of category objects
   * @throws Will not throw - returns default categories on error
   */
  async getCategories() {
    try {
      // Check memory cache first
      if (this.isCacheValid()) {
        console.log('[CategoryService] Returning cached categories');
        return this.cache;
      }

      // Try to fetch from API
      const categories = await this.fetchFromAPI();
      
      if (categories && Array.isArray(categories)) {
        // Store in memory cache
        this.setCache(categories);
        
        // Also store in localStorage for persistence
        this.setLocalStorageCache(categories);
        
        return categories;
      }

      // If API returns empty, try localStorage cache
      const cachedCategories = this.getLocalStorageCache();
      if (cachedCategories) {
        this.setCache(cachedCategories);
        console.log('[CategoryService] Returning localStorage cached categories');
        return cachedCategories;
      }

      // Fallback to default categories
      console.log('[CategoryService] Using default categories');
      this.setCache(this.defaultCategories);
      return this.defaultCategories;
    } catch (error) {
      console.error('[CategoryService] Error fetching categories:', error);
      
      // Try localStorage as fallback
      const cachedCategories = this.getLocalStorageCache();
      if (cachedCategories) {
        this.setCache(cachedCategories);
        return cachedCategories;
      }

      // Final fallback to default categories
      this.setCache(this.defaultCategories);
      return this.defaultCategories;
    }
  }

  /**
   * Get category by ID
   * 
   * @param {number} categoryId - Category ID to retrieve
   * @returns {Promise<Object|null>} Category object or null if not found
   */
  async getCategoryById(categoryId) {
    try {
      const categories = await this.getCategories();
      return categories.find(cat => cat.id === categoryId) || null;
    } catch (error) {
      console.error('[CategoryService] Error getting category by ID:', error);
      return null;
    }
  }

  /**
   * Create new category
   * 
   * @param {Object} categoryData - Category data { name, description }
   * @returns {Promise<Object>} Created category object
   * @throws {Error} If creation fails
   */
  async createCategory(categoryData) {
    const token = this.getAuthToken();
    if (!token) {
      throw new Error('Não autenticado. Faça login para criar categorias.');
    }

    try {
      const response = await fetch(`${API_URL}/category`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(categoryData)
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const createdCategory = await response.json();
      
      // Invalidate cache
      this.invalidateCache();
      
      // Refresh categories
      await this.getCategories();
      
      return createdCategory;
    } catch (error) {
      console.error('[CategoryService] Error creating category:', error);
      throw new Error(`Erro ao criar categoria: ${error.message}`);
    }
  }

  /**
   * Fetch categories from API
   * 
   * @private
   * @returns {Promise<Array>} Array of categories from API
   */
  async fetchFromAPI() {
    const token = this.getAuthToken();
    
    const headers = {
      'Content-Type': 'application/json'
    };

    // Add auth header if token exists
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}/category`, {
      method: 'GET',
      headers
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    return await response.json();
  }

  /**
   * Get auth token from localStorage
   * 
   * @private
   * @returns {string|null} JWT token or null
   */
  getAuthToken() {
    return localStorage.getItem('voidVssToken');
  }

  /**
   * Check if memory cache is still valid
   * 
   * @private
   * @returns {boolean} True if cache exists and is within duration
   */
  isCacheValid() {
    if (!this.cache || !this.cacheTime) {
      return false;
    }

    const now = Date.now();
    return (now - this.cacheTime) < CACHE_DURATION;
  }

  /**
   * Set memory cache
   * 
   * @private
   * @param {Array} categories - Categories to cache
   */
  setCache(categories) {
    this.cache = categories;
    this.cacheTime = Date.now();
  }

  /**
   * Invalidate memory cache
   * 
   * @private
   */
  invalidateCache() {
    this.cache = null;
    this.cacheTime = null;
  }

  /**
   * Set localStorage cache
   * 
   * @private
   * @param {Array} categories - Categories to cache
   */
  setLocalStorageCache(categories) {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({
        categories,
        timestamp: Date.now()
      }));
    } catch (error) {
      console.warn('[CategoryService] Unable to cache to localStorage:', error);
    }
  }

  /**
   * Get localStorage cache
   * 
   * @private
   * @returns {Array|null} Cached categories or null
   */
  getLocalStorageCache() {
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      if (!cached) return null;

      const { categories, timestamp } = JSON.parse(cached);
      
      // Check if cache is still valid (24 hours)
      if (Date.now() - timestamp > 24 * 60 * 60 * 1000) {
        localStorage.removeItem(CACHE_KEY);
        return null;
      }

      return categories;
    } catch (error) {
      console.warn('[CategoryService] Error reading localStorage cache:', error);
      return null;
    }
  }

  /**
   * Clear all caches (memory and localStorage)
   * 
   * @public
   */
  clearAllCaches() {
    this.invalidateCache();
    try {
      localStorage.removeItem(CACHE_KEY);
    } catch (error) {
      console.warn('[CategoryService] Error clearing localStorage:', error);
    }
  }

  /**
   * Get default categories
   * 
   * @public
   * @returns {Array} Default categories
   */
  getDefaultCategories() {
    return this.defaultCategories;
  }

  /**
   * Validate category
   * 
   * @public
   * @param {number} categoryId - Category ID to validate
   * @returns {Promise<boolean>} True if category exists
   */
  async validateCategory(categoryId) {
    try {
      const categories = await this.getCategories();
      return categories.some(cat => cat.id === categoryId);
    } catch (error) {
      console.error('[CategoryService] Error validating category:', error);
      return false;
    }
  }

  /**
   * Get categories count
   * 
   * @public
   * @returns {Promise<number>} Number of categories
   */
  async getCategoriesCount() {
    try {
      const categories = await this.getCategories();
      return categories.length;
    } catch (error) {
      console.error('[CategoryService] Error getting categories count:', error);
      return this.defaultCategories.length;
    }
  }
}

const categoryService = new CategoryService();

export default categoryService;
