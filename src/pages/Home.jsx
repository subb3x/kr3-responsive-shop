import { Link } from 'react-router-dom'
import Featured from '../components/Featured.jsx'
import { heroAlt, visitAlt } from '../data/imageAlts.js'
import { products } from '../data/products.js'
import { usePageMeta } from '../hooks/usePageMeta.js'
import { asset } from '../utils.js'

export default function Home() {
  usePageMeta(
    'Настольные игры',
    'TableWorld — магазин настольных игр в Коммунарке у метро «Потапово»: Монополия, UNO, Манчкин, Каркассон, Ticket to Ride и другие игры для семьи и компании.',
  )

  return (
    <div className="home-page">
      <section className="hero">
        <picture>
          <source media="(min-width: 768px)" srcSet={asset('images/hero.webp')} />
          <img src={asset('images/hero-small.webp')} alt={heroAlt} width="960" height="640" fetchPriority="high" />
        </picture>
        <div className="wrap hero-content">
          <p className="eyebrow">Магазин настольных игр</p>
          <h1>Сыграем<br /> ещё одну?</h1>
          <p>Первая партия в «Уно», реванш в «Монополии» или целый вечер с друзьями. Выберите игру, ради которой захочется собраться.</p>
          <Link className="button accent" to="/catalog">Перейти в каталог</Link>
        </div>
      </section>
      <section className="wrap section home-picks">
        <div className="section-heading">
          <div><p className="eyebrow">Популярное</p><h2>Что на столе сегодня</h2></div>
          <Link className="button outline" to="/catalog">Все игры</Link>
        </div>
        <Featured games={products.slice(0, 8)} />
      </section>
      <section className="home-visit">
        <div className="wrap visit-grid">
          <div>
            <p className="eyebrow">TableWorld в Коммунарке</p>
            <h2>Встретимся у Потапово</h2>
            <p>Можно посмотреть коробки вживую, выбрать подарок или подобрать игру под свою компанию.</p>
            <Link className="button" to="/contacts#contacts">Как добраться</Link>
          </div>
          <img src={asset('images/visit.webp')} alt={visitAlt} width="960" height="640" loading="lazy" />
        </div>
      </section>
    </div>
  )
}
