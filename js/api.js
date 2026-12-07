// Запросы к backend на Go (папка backend/, запуск: cd backend && go run .).
const apiUrl = 'http://localhost:8080/api';
const tokenKey = 'tableworld-token';

function getToken() {
  try {
    return localStorage.getItem(tokenKey);
  } catch {
    return null;
  }
}

function setToken(token) {
  try {
    if (token) localStorage.setItem(tokenKey, token);
    else localStorage.removeItem(tokenKey);
  } catch {
    // Без хранилища вход действует до перезагрузки страницы.
  }
}

async function api(path, method = 'GET', body) {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers['Content-Type'] = 'application/json';

  let response;
  try {
    response = await fetch(apiUrl + path, {method, headers, body: body && JSON.stringify(body)});
  } catch {
    throw new Error('Сервер недоступен. Запустите backend: cd backend && go run .');
  }

  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 && token) setToken(null);
    const error = new Error(data.error || 'Ошибка сервера.');
    error.status = response.status;
    throw error;
  }
  return data;
}

// Ссылка для сообщений: текст попадает в DOM через textContent, а не innerHTML.
function createLink(href, text) {
  const link = document.createElement('a');
  link.href = href;
  link.textContent = text;
  return link;
}
