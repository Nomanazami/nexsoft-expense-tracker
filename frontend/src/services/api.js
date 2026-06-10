const BASE_URL = import.meta.env.VITE_API_URL 
  ? `${import.meta.env.VITE_API_URL}/api` 
  : 'http://localhost:5000/api';

// Helper to construct request headers including JWT token
const getHeaders = () => {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

// Response handler helper
const handleResponse = async (response) => {
  const isJson = response.headers.get('content-type')?.includes('application/json');
  const data = isJson ? await response.json() : null;

  if (!response.ok) {
    // Return error message from backend if exists, otherwise fallback to status text
    const errorMsg = data?.message || response.statusText || 'Request failed';
    throw new Error(errorMsg);
  }

  return data;
};

export const api = {
  // Authentication services
  auth: {
    login: async (email, password) => {
      const response = await fetch(`${BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await handleResponse(response);
      if (data.token) {
        localStorage.setItem('token', data.token);
      }
      return data;
    },

    register: async (name, email, password) => {
      const response = await fetch(`${BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await handleResponse(response);
      if (data.token) {
        localStorage.setItem('token', data.token);
      }
      return data;
    },

    logout: () => {
      localStorage.removeItem('token');
    },

    getCurrentUser: async () => {
      const response = await fetch(`${BASE_URL}/auth/me`, {
        method: 'GET',
        headers: getHeaders(),
      });
      return handleResponse(response);
    },
  },

  // Transactions services
  transactions: {
    getAll: async (filters = {}) => {
      const queryParams = new URLSearchParams();
      Object.keys(filters).forEach((key) => {
        if (filters[key] !== undefined && filters[key] !== null && filters[key] !== '') {
          queryParams.append(key, filters[key]);
        }
      });
      
      const queryStr = queryParams.toString() ? `?${queryParams.toString()}` : '';
      const response = await fetch(`${BASE_URL}/transactions${queryStr}`, {
        method: 'GET',
        headers: getHeaders(),
      });
      return handleResponse(response);
    },

    create: async (transactionData) => {
      const response = await fetch(`${BASE_URL}/transactions`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(transactionData),
      });
      return handleResponse(response);
    },

    update: async (id, transactionData) => {
      const response = await fetch(`${BASE_URL}/transactions/${id}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(transactionData),
      });
      return handleResponse(response);
    },

    delete: async (id) => {
      const response = await fetch(`${BASE_URL}/transactions/${id}`, {
        method: 'DELETE',
        headers: getHeaders(),
      });
      return handleResponse(response);
    },
  },
};
