import { Link } from 'react-router-dom'
import CatalogView from '../components/CatalogView.jsx'
import Featured from '../components/Featured.jsx'
import { products } from '../data/products.js'

export default function Category() {
  return (
    <>
      <CatalogView
        heading="Семейные игры"
        documentTitle="Семейные игры"
        description="Семейные настольные игры в TableWorld: Монополия, Монополия Junior, Ticket to Ride, Каркассон, Азул и другие игры для детей и взрослых."
        defaultCategory="family"
      />
      <section className="band">
        <div className="wrap section">
          <div className="section-heading">
            <h2>Другие игры в каталоге</h2>
            <Link className="button outline" to="/catalog">Все игры</Link>
          </div>
          <Featured games={products.filter(item => item.category !== 'family').slice(0, 8)} />
        </div>
      </section>
    </>
  )
}
