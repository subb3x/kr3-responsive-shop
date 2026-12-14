import { Link } from 'react-router-dom'

function Icon({ children }) {
  return (
    <span className="footer-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{children}</svg>
    </span>
  )
}

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <Link className="brand" to="/"><span className="brand-mark" aria-hidden="true">8</span>TableWorld</Link>
            <p>Настольные игры для семейных вечеров, встреч с друзьями и тех, кто всегда готов сыграть ещё одну партию.</p>
          </div>
          <nav aria-label="Навигация в подвале">
            <h2>Навигация</h2>
            <Link to="/">Главная</Link>
            <Link to="/catalog">Каталог</Link>
            <Link to="/about">О магазине</Link>
            <Link to="/contacts">Контакты</Link>
          </nav>
          <div>
            <h2>Мы на связи</h2>
            <ul className="footer-contacts">
              <li><Icon><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" /></Icon><Link to="/contacts#contacts">Москва, Коммунарка, ул. Александры Монаховой, 85к1</Link></li>
              <li><Icon><path d="M5 4h3.5l1.7 4.3-2.2 1.4a11 11 0 0 0 6.3 6.3l1.4-2.2L20 15.5V19a1.5 1.5 0 0 1-1.6 1.5A16.5 16.5 0 0 1 3.5 5.6 1.5 1.5 0 0 1 5 4Z" /></Icon><a href="tel:+79137900319">+7 (913) 790-03-19</a></li>
              <li><Icon><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></Icon><span>09:00–21:00</span></li>
              <li><Icon><rect x="3.5" y="5.5" width="17" height="13" rx="2" /><path d="m4 7 8 6 8-6" /></Icon><a href="mailto:subb3x@gmail.com">subb3x@gmail.com</a></li>
            </ul>
            <div className="social-links">
              <a className="social-link" href="https://t.me/suptrix">Telegram</a>
              <a className="social-link" href="https://vk.ru/id365700185">VK</a>
            </div>
          </div>
        </div>
        <p className="footer-bottom">© 2026 TableWorld. Все права защищены.</p>
      </div>
    </footer>
  )
}
