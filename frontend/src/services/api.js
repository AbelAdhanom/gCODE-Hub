const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3002/api';
const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

const getLanguage = () => localStorage.getItem('language') || localStorage.getItem('gcode-language') || 'en';

const localizeResponse = value => {
  if (Array.isArray(value)) return value.map(localizeResponse);
  if (!value || typeof value !== 'object' || getLanguage() !== 'am') return value;

  return Object.entries(value).reduce((localized, [key, field]) => {
    if (key.endsWith('Am')) return localized;
    const amValue = value[`${key}Am`];
    localized[key] = amValue !== undefined && amValue !== null && amValue !== ''
      ? amValue
      : localizeResponse(field);
    return localized;
  }, {});
};

class ApiService {
  constructor(baseURL) {
    this.baseURL = baseURL;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    
    // Properly merge headers with deep copy to avoid overwriting
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    };
    
    const config = {
      ...options,
      headers,
    };

    if (config.body && typeof config.body === 'object') {
      config.body = JSON.stringify(config.body);
    }

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        let errMessage = `HTTP ${response.status}: ${response.statusText}`;
        try {
          const errData = await response.json();
          if (errData && errData.message) {
            errMessage = Array.isArray(errData.message) ? errData.message.join(', ') : errData.message;
          }
        } catch (e) {}
        throw new Error(errMessage);
      }

      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        return localizeResponse(await response.json());
      }
      
      return await response.text();
    } catch (error) {
      console.error('API Request failed:', error);
      throw error;
    }
  }

  get(endpoint, options = {}) {
    return this.request(endpoint, { ...options, method: 'GET' });
  }

  post(endpoint, data, options = {}) {
    return this.request(endpoint, {
      ...options,
      method: 'POST',
      body: data,
    });
  }

  put(endpoint, data, options = {}) {
    return this.request(endpoint, {
      ...options,
      method: 'PUT',
      body: data,
    });
  }

  patch(endpoint, data, options = {}) {
    return this.request(endpoint, {
      ...options,
      method: 'PATCH',
      ...(data === undefined ? {} : { body: data }),
    });
  }

  delete(endpoint, options = {}) {
    return this.request(endpoint, { ...options, method: 'DELETE' });
  }
}

export const apiService = new ApiService(API_BASE_URL);
export { USE_MOCK, API_BASE_URL };