// Личный кабинет: вход, регистрация и профиль хранятся на Go-сервере (SQLite).
const loginPanel = document.querySelector('[data-login-panel]');
const loginForm = document.querySelector('[data-login-form]');
const loginStatus = document.querySelector('[data-login-status]');
const profilePanel = document.querySelector('[data-profile-panel]');
const profileForm = document.querySelector('[data-account-form]');
const profileStatus = document.querySelector('[data-account-status]');
const profileLogin = document.querySelector('[data-profile-login]');

function showProfile(user) {
  loginPanel.hidden = Boolean(user);
  profilePanel.hidden = !user;
  if (!user) return;
  profileLogin.textContent = user.login;
  profileForm.elements.name.value = user.name;
  profileForm.elements.email.value = user.email;
}

loginForm.addEventListener('submit', async event => {
  event.preventDefault();
  const fields = new FormData(loginForm);
  const action = event.submitter?.value === 'register' ? 'register' : 'login';
  const login = fields.get('login').trim();
  const password = fields.get('password');

  if (login.length < 3) {
    loginStatus.textContent = 'Логин должен содержать не меньше 3 символов.';
    loginForm.elements.login.focus();
    return;
  }
  if (password.length < 6) {
    loginStatus.textContent = 'Пароль должен содержать не меньше 6 символов.';
    loginForm.elements.password.focus();
    return;
  }

  try {
    const result = await api(`/${action}`, 'POST', {login, password});
    setToken(result.token);
    loginForm.reset();
    loginStatus.textContent = '';
    showProfile(result.user);
    profileStatus.textContent = action === 'register' ? 'Аккаунт создан, вы вошли.' : 'Вы вошли в профиль.';
    profileForm.elements.name.focus();
    loadCart().catch(() => showCartCount(0));
    loadFavorites();
  } catch (error) {
    loginStatus.textContent = error.message;
  }
});

profileForm.addEventListener('submit', async event => {
  event.preventDefault();
  const fields = new FormData(profileForm);
  const name = fields.get('name').trim();
  if (!name) {
    profileStatus.textContent = 'Введите имя.';
    profileForm.elements.name.focus();
    return;
  }

  try {
    showProfile(await api('/profile', 'PUT', {name, email: fields.get('email').trim()}));
    profileStatus.textContent = 'Профиль сохранён на сервере.';
  } catch (error) {
    profileStatus.textContent = error.message;
    if (error.status === 401) showProfile(null);
  }
});

document.querySelector('[data-logout]').addEventListener('click', async () => {
  try {
    await api('/logout', 'POST');
  } catch {
    // Даже без ответа сервера выходим локально.
  }
  setToken(null);
  profileStatus.textContent = '';
  showProfile(null);
  showCartCount(0);
  loadFavorites();
  loginForm.elements.login.focus();
});

if (getToken()) {
  api('/profile')
    .then(showProfile)
    .catch(error => {
      showProfile(null);
      loginStatus.textContent = error.message;
    });
} else {
  showProfile(null);
}
