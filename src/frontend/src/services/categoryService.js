import api from './api';

// Get all categories
export const getCategories = async () => {
  try {
    const response = await api.get('/categories');
    return response.data;
  } catch (error) {
    throw error.response?.data?.message || 'Failed to fetch categories';
  }
};

// Get a single category by ID
export const getCategoryById = async (categoryId) => {
  try {
    const response = await api.get(`/categories/${categoryId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data?.message || 'Failed to fetch category';
  }
};

// Create a new category (admin only)
export const createCategory = async (categoryData) => {
  try {
    const response = await api.post('/categories', categoryData);
    return response.data;
  } catch (error) {
    throw error.response?.data?.message || 'Failed to create category';
  }
};

// Update a category (admin only)
export const updateCategory = async (categoryId, categoryData) => {
  try {
    const response = await api.put(`/categories/${categoryId}`, categoryData);
    return response.data;
  } catch (error) {
    throw error.response?.data?.message || 'Failed to update category';
  }
};

// Delete a category (admin only)
export const deleteCategory = async (categoryId) => {
  try {
    const response = await api.delete(`/categories/${categoryId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data?.message || 'Failed to delete category';
  }
};