import { Link, NavLink } from 'react-router-dom'
import { useCart } from '../context/CartContext.jsx'
import { useFavorites } from '../context/FavoritesContext.jsx'
import { asset } from '../utils.js'

const links = [
  { to: '/', label: 'Главная', end: true },
  { to: '/catalog', label: 'Каталог' },
  { to: '/about', label: 'О магазине' },
  { to: '/contacts', label: 'Контакты' },
]

export default function Header() {
  const favorites = useFavorites()
  const cart = useCart()

  return (
    <header className="site-header">
      <div className="wrap header-row">
        <Link className="brand" to="/"><span className="brand-mark" aria-hidden="true">8</span>TableWorld</Link>
        <nav className="site-nav" aria-label="Основная навигация">
          {links.map(link => (
            <NavLink key={link.to} to={link.to} end={link.end}>{link.label}</NavLink>
          ))}
        </nav>
        <div className="header-actions">
          <button className="theme-toggle" type="button" data-theme-toggle aria-label="Тёмная тема" title="Включить тёмную тему" aria-pressed="false">
            <svg className="theme-icon theme-moon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20.8 13.4A8.8 8.8 0 0 1 10.6 3.2a8.9 8.9 0 1 0 10.2 10.2Z" /></svg>
            <svg className="theme-icon theme-sun" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19" /></svg>
          </button>
          <Link className="favorites-link" to="/catalog?favorites=1" aria-label="Избранное">
            <img className="favorites-icon" src={asset('images/heart-outline.svg')} width="22" height="22" alt="" />
            <span>{favorites.count}</span>
          </Link>
          <Link className="favorites-link cart-link" to="/cart" aria-label="Корзина">
            <svg className="cart-icon" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 4h2.2l2.1 10.2a1.5 1.5 0 0 0 1.5 1.2h8.4a1.5 1.5 0 0 0 1.5-1.1L20.5 8H6.1" /><circle cx="9.5" cy="19.5" r="1.3" /><circle cx="17" cy="19.5" r="1.3" /></svg>
            <span>{cart.count}</span>
          </Link>
          <NavLink className="account-link" to="/account" aria-label="Личный кабинет" title="Личный кабинет">
            <svg className="account-icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="8" r="3.5" /><path d="M5 20v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2" /></svg>
          </NavLink>
        </div>
      </div>
    </header>
  )
}
