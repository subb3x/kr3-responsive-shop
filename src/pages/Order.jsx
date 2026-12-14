import { Link, useSearchParams } from 'react-router-dom'
import Featured from '../components/Featured.jsx'
import OrderForm from '../components/OrderForm.jsx'
import { products } from '../data/products.js'
import { usePageMeta } from '../hooks/usePageMeta.js'

export default function Order() {
  const [params] = useSearchParams()
  const requested = params.get('id')
  const gameId = products.some(item => item.id === requested) ? requested : ''

  usePageMeta(
    'Заявка',
    'Оставьте заявку на покупку настольной игры в TableWorld: выберите игру, укажите имя и телефон — мы свяжемся с вами и подготовим заказ.',
  )

  return (
    <>
      <section className="wrap section order-page">
        <nav className="breadcrumbs" aria-label="Хлебные крошки">
          <Link to="/">Главная</Link> / <Link to="/catalog">Каталог</Link> / <span>Заявка</span>
        </nav>
        <h1>Оставить заявку</h1>
        <p className="lead">Выберите игру и укажите, как с вами связаться.</p>
        <OrderForm key={gameId} idPrefix="order" gameId={gameId} className="order-form panel" />
      </section>
      <section className="band">
        <div className="wrap section">
          <div className="section-heading">
            <h2>Посмотрите другие игры</h2>
            <Link className="button outline" to="/catalog">Весь каталог</Link>
          </div>
          <Featured games={products.filter(item => item.id !== gameId).slice(0, 8)} />
        </div>
      </section>
    </>
  )
}
