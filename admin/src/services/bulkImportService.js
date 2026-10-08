import { API_BASE_URL } from './api';

const getAuthToken = () => {
  const token = localStorage.getItem('auth_token') || localStorage.getItem('admin_auth_token') || '';
  return token.replace('Bearer ', '').trim();
};

export const bulkImportService = {
  // Bulk import vacancies
  importVacancies: async (csvFile, previewData) => {
    const token = getAuthToken();
    if (!token) throw new Error('Authentication required');

    const formData = new FormData();
    formData.append('file', csvFile);

    const response = await fetch(`${API_BASE_URL}/v1/admin/vacancies/bulk-import`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to import vacancies');
    }

    return response.json();
  },

  // Bulk import products
  importProducts: async (csvFile, previewData) => {
    const token = getAuthToken();
    if (!token) throw new Error('Authentication required');

    const formData = new FormData();
    formData.append('file', csvFile);

    const response = await fetch(`${API_BASE_URL}/v1/admin/products/bulk-import`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to import products');
    }

    return response.json();
  },

  // Bulk import internships
  importInternships: async (csvFile, previewData) => {
    const token = getAuthToken();
    if (!token) throw new Error('Authentication required');

    const formData = new FormData();
    formData.append('file', csvFile);

    const response = await fetch(`${API_BASE_URL}/v1/admin/internships/bulk-import`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to import internships');
    }

    return response.json();
  },

  // Bulk import services
  importServices: async (csvFile, previewData) => {
    const token = getAuthToken();
    if (!token) throw new Error('Authentication required');

    const formData = new FormData();
    formData.append('file', csvFile);

    const response = await fetch(`${API_BASE_URL}/v1/admin/services/bulk-import`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to import services');
    }

    return response.json();
  },

  // Bulk import tenders
  importTenders: async (csvFile, previewData) => {
    const token = getAuthToken();
    if (!token) throw new Error('Authentication required');

    const formData = new FormData();
    formData.append('file', csvFile);

    const response = await fetch(`${API_BASE_URL}/v1/admin/tenders/bulk-import`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to import tenders');
    }

    return response.json();
  },

  // Parse CSV file to JSON
  parseCSV: (csvText) => {
    const lines = csvText.split('\n').filter(line => line.trim());
    if (lines.length < 2) throw new Error('File must contain header and data rows');

    const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
    const data = lines.slice(1).map(line => {
      const values = line.split(',').map(v => v.trim());
      const obj = {};
      headers.forEach((header, idx) => {
        obj[header] = values[idx] || '';
      });
      return obj;
    }).filter(row => Object.values(row).some(v => v));

    return { headers, data };
  },

  // Validate CSV structure
  validateStructure: (headers, itemType) => {
    const requiredFields = {
      vacancy: ['title', 'department', 'location'],
      product: ['name', 'category', 'description'],
      internship: ['title', 'department', 'location'],
      service: ['name', 'category', 'description'],
      tender: ['title', 'category', 'description']
    };

    const required = requiredFields[itemType] || [];
    const missing = required.filter(field => !headers.includes(field));

    if (missing.length > 0) {
      throw new Error(`Missing required fields: ${missing.join(', ')}`);
    }

    return true;
  }
};
