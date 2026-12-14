import { Link } from 'react-router-dom'
import Featured from '../components/Featured.jsx'
import { heroAlt } from '../data/imageAlts.js'
import { products } from '../data/products.js'
import { usePageMeta } from '../hooks/usePageMeta.js'
import { asset } from '../utils.js'

const assortment = ['ticket-to-ride', 'bang', 'azul', 'munchkin-2']

export default function About() {
  usePageMeta(
    'О магазине',
    'О магазине TableWorld: подбираем настольные игры для семейных вечеров, компаний друзей и подарков. Ответы на частые вопросы покупателей.',
  )

  return (
    <>
      <section className="wrap section split intro-screen">
        <div>
          <p className="eyebrow">О TableWorld</p>
          <h1>Игры, за которыми собираются</h1>
          <p className="lead">Мы собрали настолки, к которым хочется возвращаться. Есть быстрые карточные игры, семейная классика и стратегии на весь вечер.</p>
          <p>У нас можно выбрать первую настольную игру, найти дополнение к любимой коробке или подобрать подарок по возрасту и числу игроков.</p>
          <Link className="button" to="/catalog">Посмотреть каталог</Link>
        </div>
        <img className="feature-photo" src={asset('images/hero.webp')} width="1200" height="800" alt={heroAlt} />
      </section>
      <section className="wrap section about-picks">
        <div className="section-heading">
          <h2>Что есть в TableWorld</h2>
          <Link className="button outline" to="/catalog">Смотреть каталог</Link>
        </div>
        <Featured games={products.filter(item => assortment.includes(item.id))} />
      </section>
      <section className="band" id="faq">
        <div className="wrap section info-screen">
          <p className="eyebrow">Покупателям</p>
          <h2>Частые вопросы</h2>
          <div className="faq">
            <details><summary>Как выбрать игру в подарок?</summary><p>Начните с возраста, количества игроков и времени партии. Для семейного вечера подойдут «Каркассон» и Ticket to Ride, для большой компании — «Кодовые имена» или «Саботёр».</p></details>
            <details><summary>Можно ли играть в дополнение отдельно?</summary><p>Дополнения «Манчкин 2» и «Манчкин 3» требуют базовой игры. У самостоятельных вариаций, например «Монополия: Сделка», есть собственные правила и комплект карт.</p></details>
            <details><summary>Где находится магазин?</summary><p>В Коммунарке, рядом с метро «Потапово». Точный адрес и схема проезда есть в разделе <Link to="/contacts#contacts">«Как добраться»</Link>.</p></details>
          </div>
        </div>
      </section>
    </>
  )
}
