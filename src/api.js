const apiUrl = import.meta.env.VITE_API_URL ?? '/api'
const tokenKey = 'tableworld-token'

export const AUTH_EXPIRED_EVENT = 'tableworld:auth-expired'

export function getToken() {
  try {
    return localStorage.getItem(tokenKey)
  } catch {
    return null
  }
}

export function setToken(token) {
  try {
    if (token) localStorage.setItem(tokenKey, token)
    else localStorage.removeItem(tokenKey)
  } catch {
  }
}

export async function api(path, method = 'GET', body, signal) {
  const headers = {}
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`
  if (body) headers['Content-Type'] = 'application/json'

  let response
  try {
    response = await fetch(apiUrl + path, { method, headers, body: body && JSON.stringify(body), signal })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new Error('Сервер недоступен. Запустите backend: cd backend && go run .')
  }

  if (response.status === 204) return null
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    if (response.status === 401 && token) {
      setToken(null)
      window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT))
    }
    const error = new Error(data.error || 'Ошибка сервера.')
    error.status = response.status
    throw error
  }
  return data
}
