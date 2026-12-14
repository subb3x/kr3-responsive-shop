import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useFavorites } from '../context/FavoritesContext.jsx'
import { asset } from '../utils.js'

export default function FavoriteButton({ product }) {
  const { user } = useAuth()
  const favorites = useFavorites()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const selected = favorites.has(product.id)

  async function handleClick() {
    if (!user) {
      navigate('/account')
      return
    }
    setBusy(true)
    try {
      await favorites.toggle(product.id)
    } catch (error) {
      alert(error.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <button
      type="button"
      className="favorite-button"
      data-favorite={product.id}
      aria-pressed={selected}
      aria-label={`Избранное: ${product.name}`}
      disabled={busy}
      onClick={handleClick}
    >
      <img
        className="favorites-icon"
        src={asset(selected ? 'images/heart-selected.svg' : 'images/heart-outline.svg')}
        width="22"
        height="22"
        alt=""
      />
    </button>
  )
}
