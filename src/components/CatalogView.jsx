import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useFavorites } from '../context/FavoritesContext.jsx'
import { categories } from '../data/categories.js'
import { products } from '../data/products.js'
import { usePageMeta } from '../hooks/usePageMeta.js'
import Filters from './Filters.jsx'
import Pagination from './Pagination.jsx'
import ProductGrid from './ProductGrid.jsx'

const pageSize = 16
const emptyFilters = { search: '', category: '', min: '', max: '' }

export default function CatalogView({ heading, documentTitle, description, defaultCategory = '' }) {
  const [params] = useSearchParams()
  const { user } = useAuth()
  const favorites = useFavorites()
  const sectionRef = useRef(null)
  const emptyRef = useRef(null)
  const focusFirstGame = useRef(false)

  const favoriteView = params.get('favorites') === '1'
  const startCategory = params.get('category') || defaultCategory
  const [applied, setApplied] = useState({
    ...emptyFilters,
    category: Object.hasOwn(categories, startCategory) ? startCategory : '',
  })
  const [requestedPage, setRequestedPage] = useState(1)

  usePageMeta(favoriteView ? 'Избранное' : documentTitle, description)

  const results = useMemo(() => {
    const search = applied.search.trim().toLowerCase()
    return (favoriteView ? favorites.games : products).filter(product => (
      (!applied.category || product.category === applied.category) &&
      (!applied.min || product.price >= Number(applied.min)) &&
      (!applied.max || product.price <= Number(applied.max)) &&
      product.name.toLowerCase().includes(search)
    ))
  }, [favoriteView, favorites.games, applied])

  const pageCount = Math.max(1, Math.ceil(results.length / pageSize))
  const page = Math.min(requestedPage, pageCount)
  const visible = results.slice((page - 1) * pageSize, page * pageSize)

  useEffect(() => {
    if (!focusFirstGame.current) return
    focusFirstGame.current = false
    sectionRef.current.querySelector('h3 a')?.focus({ preventScroll: true })
    sectionRef.current.scrollIntoView({ block: 'start' })
  }, [page])

  function applyFilters(filters) {
    setApplied(filters)
    setRequestedPage(1)
  }

  function emptyMessage() {
    if (!favoriteView) return 'Игры по этим фильтрам не найдены.'
    if (!user) return <>Войдите в <Link to="/account">личный кабинет</Link>, чтобы сохранять игры в избранное.</>
    if (!favorites.count) return 'Здесь появятся игры, которые вы отметите сердечком.'
    return 'Игры по этим фильтрам не найдены.'
  }

  return (
    <div className="wrap section catalog-page">
      <nav className="breadcrumbs" aria-label="Хлебные крошки"><Link to="/">Главная</Link> / <span>Каталог</span></nav>
      <p className="eyebrow">Настольные игры</p>
      <h1>{favoriteView ? 'Избранное' : heading}</h1>
      <div className="catalog-layout">
        <aside className="catalog-filters">
          <h2>Фильтры</h2>
          <Filters
            initial={applied}
            onApply={applyFilters}
            onReset={() => applyFilters(emptyFilters)}
          />
        </aside>
        <section className="catalog-products" aria-label="Игры" ref={sectionRef}>
          <div className="catalog-toolbar">
            <nav className="catalog-tabs" aria-label="Выбор подборки">
              <Link to="/catalog" aria-current={favoriteView ? undefined : 'page'}>Все игры</Link>
              <Link to="/catalog?favorites=1" aria-current={favoriteView ? 'page' : undefined}>Избранное</Link>
            </nav>
            <p className="muted" aria-live="polite">Найдено: {results.length}</p>
          </div>
          <ProductGrid
            games={visible}
            className="products-grid catalog-grid"
            removeOnUnfavorite={favoriteView}
            focusFallback={emptyRef}
          />
          <p className="empty-state" ref={emptyRef} tabIndex={-1} hidden={results.length > 0}>{emptyMessage()}</p>
          <Pagination
            page={page}
            pageCount={pageCount}
            onChange={number => {
              focusFirstGame.current = true
              setRequestedPage(number)
            }}
          />
        </section>
      </div>
    </div>
  )
}
