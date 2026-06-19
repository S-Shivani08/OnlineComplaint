const BASE_URL = 'http://localhost:5000/api';

/**
 * Reusable fetch wrapper for making API calls to the server.
 * Automatically attaches JWT tokens if present in localStorage.
 */
const apiRequest = async (endpoint, options = {}) => {
  const token = localStorage.getItem('token');
  
  const headers = {
    ...options.headers,
  };

  const bodyIsFormData = options.body instanceof FormData;
  if (!bodyIsFormData) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    ...options,
    headers,
  };

  if (options.body && !bodyIsFormData && typeof options.body === 'object') {
    config.body = JSON.stringify(options.body);
  }

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, config);
    
    // Parse json response (handle empty bodies gracefully)
    let data = {};
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    }

    if (!response.ok) {
      const error = new Error(data.message || 'An error occurred during the request.');
      error.status = response.status;
      error.errors = data.errors || null; // For field-specific validation errors
      throw error;
    }

    return data;
  } catch (err) {
    // If it's already our custom error, throw it directly
    if (err.status) throw err;
    
    // Otherwise, throw network/connection errors
    const networkError = new Error('Connection failed. Please check if the server is running.');
    networkError.status = 503;
    throw networkError;
  }
};

export default apiRequest;
