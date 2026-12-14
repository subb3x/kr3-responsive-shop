import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import ProductGrid from '../components/ProductGrid.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useFavorites } from '../context/FavoritesContext.jsx'
import { usePageMeta } from '../hooks/usePageMeta.js'
import { asset } from '../utils.js'

function LoginPanel({ onSignedIn, autoFocus }) {
  const auth = useAuth()
  const [fields, setFields] = useState({ login: '', password: '' })
  const [status, setStatus] = useState('')
  const loginRef = useRef(null)
  const passwordRef = useRef(null)

  useEffect(() => {
    if (autoFocus) loginRef.current.focus()
  }, [autoFocus])

  async function handleSubmit(event) {
    event.preventDefault()
    const action = event.nativeEvent.submitter?.value === 'register' ? 'register' : 'login'
    const login = fields.login.trim()

    if (login.length < 3) {
      setStatus('Логин должен содержать не меньше 3 символов.')
      loginRef.current.focus()
      return
    }
    if (fields.password.length < 6) {
      setStatus('Пароль должен содержать не меньше 6 символов.')
      passwordRef.current.focus()
      return
    }

    try {
      await auth[action](login, fields.password)
      onSignedIn(action === 'register' ? 'Аккаунт создан, вы вошли.' : 'Вы вошли в профиль.')
    } catch (error) {
      setStatus(error.message)
    }
  }

  const set = name => event => setFields(current => ({ ...current, [name]: event.target.value }))

  return (
    <section className="account-panel" aria-labelledby="login-title">
      <h2 id="login-title">Вход в профиль</h2>
      <p className="form-note">Нет аккаунта? Придумайте логин и пароль и нажмите «Зарегистрироваться».</p>
      <form className="account-form" onSubmit={handleSubmit} noValidate>
        <div className="account-fields">
          <div className="form-field">
            <label htmlFor="login-name">Логин</label>
            <input id="login-name" name="login" autoComplete="username" minLength={3} maxLength={40} required ref={loginRef} value={fields.login} onChange={set('login')} />
          </div>
          <div className="form-field">
            <label htmlFor="login-password">Пароль</label>
            <input id="login-password" name="password" type="password" autoComplete="current-password" minLength={6} required ref={passwordRef} value={fields.password} onChange={set('password')} />
          </div>
        </div>
        <div className="account-form-actions">
          <button className="button" type="submit" value="login">Войти</button>
          <button className="button outline" type="submit" value="register">Зарегистрироваться</button>
          <p role="status">{status}</p>
        </div>
      </form>
    </section>
  )
}

function ProfilePanel({ notice, onLogout }) {
  const { user, updateProfile } = useAuth()
  const [fields, setFields] = useState({ name: user.name, email: user.email })
  const [saved, setSaved] = useState('')
  const nameRef = useRef(null)
  const status = saved || notice

  useEffect(() => {
    if (notice) nameRef.current.focus()
  }, [notice])

  async function handleSubmit(event) {
    event.preventDefault()
    const name = fields.name.trim()
    if (!name) {
      setSaved('Введите имя.')
      nameRef.current.focus()
      return
    }
    try {
      await updateProfile(name, fields.email.trim())
      setSaved('Профиль сохранён на сервере.')
    } catch (error) {
      setSaved(error.message)
    }
  }

  const set = name => event => setFields(current => ({ ...current, [name]: event.target.value }))

  return (
    <section className="account-panel" aria-labelledby="profile-title">
      <div className="section-heading">
        <h2 id="profile-title">Профиль</h2>
        <button className="button outline" type="button" onClick={onLogout}>Выйти</button>
      </div>
      <p className="form-note">Вы вошли как <strong>{user.login}</strong>.</p>
      <form className="account-form" onSubmit={handleSubmit}>
        <div className="account-fields">
          <div className="form-field">
            <label htmlFor="profile-name">Имя</label>
            <input id="profile-name" name="name" autoComplete="given-name" maxLength={80} required ref={nameRef} value={fields.name} onChange={set('name')} />
          </div>
          <div className="form-field">
            <label htmlFor="profile-email">E-mail</label>
            <input id="profile-email" name="email" type="email" autoComplete="email" maxLength={120} value={fields.email} onChange={set('email')} />
          </div>
        </div>
        <div className="account-form-actions">
          <button className="button" type="submit">Сохранить профиль</button>
          <p role="status">{status}</p>
        </div>
      </form>
    </section>
  )
}

export default function Account() {
  usePageMeta('Личный кабинет', 'Личный кабинет покупателя TableWorld: профиль и избранные настольные игры.')
  const { user, checking, logout } = useAuth()
  const favorites = useFavorites()
  const emptyRef = useRef(null)
  const [signedIn, setSignedIn] = useState('')
  const [justLoggedOut, setJustLoggedOut] = useState(false)

  async function handleLogout() {
    await logout()
    setSignedIn('')
    setJustLoggedOut(true)
  }

  return (
    <div className="wrap section account-page">
      <div className="account-heading">
        <div className="account-badge"><span className="brand-mark" aria-hidden="true">8</span></div>
        <div>
          <h1>Личный кабинет</h1>
          <p>Профиль, корзина и избранное хранятся на сервере TableWorld.</p>
        </div>
      </div>
      {checking && <p role="status">Проверяем вход…</p>}
      {!checking && !user && (
        <LoginPanel
          autoFocus={justLoggedOut}
          onSignedIn={message => {
            setJustLoggedOut(false)
            setSignedIn(message)
          }}
        />
      )}
      {!checking && user && (
        <ProfilePanel notice={signedIn} onLogout={handleLogout} />
      )}
      <section className="account-panel" aria-labelledby="saved-games-title">
        <div className="section-heading">
          <h2 id="saved-games-title">Избранные игры <span className="account-count">{favorites.count}</span></h2>
          <Link className="button outline" to="/catalog">В каталог</Link>
        </div>
        <ProductGrid
          games={favorites.games}
          className="products-grid featured-grid"
          removeOnUnfavorite
          focusFallback={emptyRef}
        />
        <div className="account-empty" ref={emptyRef} tabIndex={-1} hidden={favorites.games.length > 0}>
          <img className="favorites-icon" src={asset('images/heart-outline.svg')} width="22" height="22" alt="" />
          <p>Здесь появятся игры, которые вы отметите сердечком.</p>
        </div>
      </section>
    </div>
  )
}
