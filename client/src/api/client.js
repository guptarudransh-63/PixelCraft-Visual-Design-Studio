const BASE_URL = '/api/v1';

export async function apiRequest(endpoint, options = {}) {
  const { method = 'GET', body, headers = {}, ...rest } = options;

  const isFormData = body instanceof FormData;

  const config = {
    method,
    headers: {
      ...(!isFormData && { 'Content-Type': 'application/json' }),
      ...headers,
    },
    credentials: 'include', // sends and receives cookies
    ...rest,
  };

  if (body) {
    config.body = isFormData ? body : JSON.stringify(body);
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, config);
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || `Request failed with status ${response.status}`);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const api = {
  // Auth
  register: (userData) => apiRequest('/auth/register', { method: 'POST', body: userData }),
  login: (credentials) => apiRequest('/auth/login', { method: 'POST', body: credentials }),
  logout: () => apiRequest('/auth/logout', { method: 'POST' }),
  getMe: () => apiRequest('/auth/me'),
  updateMe: (data) => apiRequest('/auth/me', { method: 'PUT', body: data }),

  // Projects
  getProjects: (params = '') => apiRequest(`/projects${params}`),
  getProject: (id) => apiRequest(`/projects/${id}`),
  createProject: (data) => apiRequest('/projects', { method: 'POST', body: data }),
  updateProject: (id, data) => apiRequest(`/projects/${id}`, { method: 'PUT', body: data }),
  deleteProject: (id) => apiRequest(`/projects/${id}`, { method: 'DELETE' }),
  duplicateProject: (id) => apiRequest(`/projects/${id}/duplicate`, { method: 'POST' }),
  toggleFavorite: (id) => apiRequest(`/projects/${id}/favorite`, { method: 'PATCH' }),

  // Templates
  getTemplates: (params = '') => apiRequest(`/templates${params}`),
  getTemplate: (id) => apiRequest(`/templates/${id}`),
  useTemplate: (id) => apiRequest(`/templates/${id}/use`, { method: 'POST' }),

  // Assets
  getAssets: () => apiRequest('/assets'),
  uploadAsset: (formData) => apiRequest('/assets', { method: 'POST', body: formData }),
  deleteAsset: (id) => apiRequest(`/assets/${id}`, { method: 'DELETE' }),

  // Folders
  getFolders: () => apiRequest('/folders'),
  createFolder: (data) => apiRequest('/folders', { method: 'POST', body: data }),
  deleteFolder: (id) => apiRequest(`/folders/${id}`, { method: 'DELETE' }),

  // AI & presets
  getResizePresets: () => apiRequest('/ai/resize-presets'),
  getTextSuggestions: (data) => apiRequest('/ai/text-suggestions', { method: 'POST', body: data }),
};
