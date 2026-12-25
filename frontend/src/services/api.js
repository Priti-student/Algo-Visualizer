const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || '/api/v1'
).replace(/\/+$/, '');

const TOKEN_KEY = 'algo_vis_auth_token';

export function getAuthToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setAuthToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

export async function apiFetch(path, options = {}) {
  const url = `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(url, { ...options, headers });

  if (!response.ok) {
    const errorText = await response.text().catch(() => '');
    let message = `Request failed with status ${response.status}`;
    try {
      const parsed = JSON.parse(errorText);
      message = parsed.detail || message;
    } catch {
      if (errorText) message = errorText;
    }
    throw new Error(message);
  }

  return response.json();
}

export const systemApi = {
  getHealth: () => apiFetch('/health'),
  getInfo: () => apiFetch('/info'),
};

export const authApi = {
  register: ({ email, password, fullName }) =>
    apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, fullName }),
    }),
  login: ({ email, password }) =>
    apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  logout: () => apiFetch('/auth/logout', { method: 'POST' }),
  me: () => apiFetch('/auth/me'),
};

export const projectsApi = {
  list: () => apiFetch('/projects'),
  create: (payload) =>
    apiFetch('/projects', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id, payload) =>
    apiFetch(`/projects/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  remove: (id) => apiFetch(`/projects/${id}`, { method: 'DELETE' }),
  listExecutions: () => apiFetch('/executions'),
  recordExecution: (payload) =>
    apiFetch('/executions', { method: 'POST', body: JSON.stringify(payload) }),
};

export const algorithmApi = {
  parse: (code) =>
    apiFetch('/algorithms/parse', {
      method: 'POST',
      body: JSON.stringify({ code }),
    }),
  validate: (code) =>
    apiFetch('/algorithms/validate', {
      method: 'POST',
      body: JSON.stringify({ code }),
    }),
  execute: ({ code, ast, inputs, entryFunction, maxSteps = 500 }) =>
    apiFetch('/algorithms/execute', {
      method: 'POST',
      body: JSON.stringify({ code, ast, inputs, entryFunction, maxSteps }),
    }),
};

export const aiApi = {
  status: () => apiFetch('/ai/status'),
  generate: ({ prompt, pseudocode = '' }) =>
    apiFetch('/ai/generate', {
      method: 'POST',
      body: JSON.stringify({ prompt, pseudocode }),
    }),
  validateCode: (language, code) =>
    apiFetch('/ai/validate-code', {
      method: 'POST',
      body: JSON.stringify({ language, code }),
    }),
};

export const testingApi = {
  analyze: (code) =>
    apiFetch('/testing/analyze', {
      method: 'POST',
      body: JSON.stringify({ code }),
    }),
  runSuite: ({ code, algorithmType = 'sort', maxSteps = 500 }) =>
    apiFetch('/testing/run-suite', {
      method: 'POST',
      body: JSON.stringify({ code, algorithmType, maxSteps }),
    }),
};

export { API_BASE_URL };
