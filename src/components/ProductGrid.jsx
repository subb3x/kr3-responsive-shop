import { useEffect, useRef } from 'react'
import ProductCard from './ProductCard.jsx'

export default function ProductGrid({ games, className = 'products-grid', removeOnUnfavorite = false, focusFallback }) {
  const gridRef = useRef(null)
  const focusRequest = useRef(null)

  function rememberNeighbour(event) {
    if (!removeOnUnfavorite) return
    const id = event.target.closest('[data-favorite]')?.dataset.favorite
    if (!id) return
    const index = games.findIndex(game => game.id === id)
    focusRequest.current = { nextId: games[index + 1]?.id ?? games[index - 1]?.id ?? null }
  }

  useEffect(() => {
    const request = focusRequest.current
    if (!request) return
    focusRequest.current = null
    const next = request.nextId && gridRef.current.querySelector(`[data-favorite="${CSS.escape(request.nextId)}"]`)
    ;(next || focusFallback?.current)?.focus()
  }, [games, focusFallback])

  return (
    <div className={className} ref={gridRef} onClickCapture={rememberNeighbour}>
      {games.map(game => <ProductCard key={game.id} product={game} />)}
    </div>
  )
}
