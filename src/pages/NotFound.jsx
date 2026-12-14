import { Link } from 'react-router-dom'
import { usePageMeta } from '../hooks/usePageMeta.js'

export default function NotFound() {
  usePageMeta('Страница не найдена')

  return (
    <div className="wrap section">
      <h1>Страница не найдена</h1>
      <p className="lead">Такого адреса нет. Возможно, ссылка устарела.</p>
      <Link className="button" to="/catalog">Перейти в каталог</Link>
    </div>
  )
}
