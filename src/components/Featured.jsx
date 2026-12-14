import ProductGrid from './ProductGrid.jsx'

export default function Featured({ games }) {
  return <ProductGrid games={games} className="products-grid featured-grid" />
}
