const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || '/api/v1'
).replace(/\/+$/, '');

export async function apiFetch(path, options = {}) {
  const url = `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => '');
    throw new Error(errorText || `Request failed with status ${response.status}`);
  }

  return response.json();
}

export const systemApi = {
  getHealth: () => apiFetch('/health'),
  getInfo: () => apiFetch('/info'),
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
