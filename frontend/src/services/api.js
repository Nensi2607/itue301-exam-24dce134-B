const API_BASE_URL = import.meta.env.VITE_API_URL

export function apiRequest(path, { token, ...options } = {}) {
  const headers = {
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  }

  return fetch(`${API_BASE_URL}${path}`, { ...options, headers })
}
