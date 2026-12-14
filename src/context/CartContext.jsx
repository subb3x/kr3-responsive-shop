import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api } from '../api.js'
import { useAuth } from './AuthContext.jsx'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const { user } = useAuth()
  const [state, setState] = useState({ owner: null, cart: null, error: '' })
  const owner = user?.login ?? null
  const mine = owner !== null && state.owner === owner
  const cart = mine ? state.cart : null
  const error = mine ? state.error : ''
  const loading = owner !== null && !mine

  useEffect(() => {
    if (owner === null) return undefined
    let cancelled = false
    api('/cart')
      .then(data => !cancelled && setState({ owner, cart: data, error: '' }))
      .catch(err => !cancelled && setState({ owner, cart: null, error: err.message }))
    return () => { cancelled = true }
  }, [owner])

  const change = useCallback(async request => {
    const data = await request()
    setState({ owner, cart: data, error: '' })
    return data
  }, [owner])

  const add = useCallback(
    productId => change(() => api('/cart', 'POST', { productId, quantity: 1 })),
    [change],
  )
  const setQuantity = useCallback(
    (id, quantity) => change(() => api(`/cart/${encodeURIComponent(id)}`, 'PUT', { quantity })),
    [change],
  )
  const remove = useCallback(
    id => change(() => api(`/cart/${encodeURIComponent(id)}`, 'DELETE')),
    [change],
  )

  const value = useMemo(
    () => ({ cart, count: cart?.count ?? 0, loading, error, add, setQuantity, remove }),
    [cart, loading, error, add, setQuantity, remove],
  )
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart нужно вызывать внутри <CartProvider>')
  return context
}
