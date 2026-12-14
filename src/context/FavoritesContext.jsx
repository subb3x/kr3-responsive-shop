import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api } from '../api.js'
import { products } from '../data/products.js'
import { useAuth } from './AuthContext.jsx'

const FavoritesContext = createContext(null)
const noFavorites = []

export function FavoritesProvider({ children }) {
  const { user } = useAuth()
  const [state, setState] = useState({ owner: null, list: [] })
  const owner = user?.login ?? null
  const ids = owner !== null && state.owner === owner ? state.list : noFavorites

  useEffect(() => {
    if (owner === null) return undefined
    let cancelled = false
    api('/favorites')
      .then(list => !cancelled && setState({ owner, list }))
      .catch(() => !cancelled && setState({ owner, list: [] }))
    return () => { cancelled = true }
  }, [owner])

  const toggle = useCallback(async id => {
    const method = ids.includes(id) ? 'DELETE' : 'PUT'
    const list = await api(`/favorites/${encodeURIComponent(id)}`, method)
    setState({ owner, list })
  }, [ids, owner])

  const value = useMemo(
    () => ({
      ids,
      count: ids.length,
      games: products.filter(game => ids.includes(game.id)),
      has: id => ids.includes(id),
      toggle,
    }),
    [ids, toggle],
  )
  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>
}

export function useFavorites() {
  const context = useContext(FavoritesContext)
  if (!context) throw new Error('useFavorites нужно вызывать внутри <FavoritesProvider>')
  return context
}
