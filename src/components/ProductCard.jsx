import { Link } from 'react-router-dom'
import { categories } from '../data/categories.js'
import { gameImage, money } from '../utils.js'
import FavoriteButton from './FavoriteButton.jsx'

export default function ProductCard({ product }) {
  const link = `/product/${product.id}`

  return (
    <article className="product-card">
      <div className="card-media">
        <Link to={link}>
          <img src={gameImage(product.id)} alt={product.alt} width="480" height="480" loading="lazy" />
        </Link>
        <FavoriteButton product={product} />
      </div>
      <div className="card-body">
        <p className="card-category">{categories[product.category]}</p>
        <h3><Link to={link}>{product.name}</Link></h3>
        <p className="card-meta">{product.players} игр. · {product.minutes} мин · {product.age}+</p>
        <div className="card-bottom">
          <strong>{money.format(product.price)}</strong>
          <Link to={link}>Подробнее<span className="sr-only">: {product.name}</span></Link>
        </div>
      </div>
    </article>
  )
}
