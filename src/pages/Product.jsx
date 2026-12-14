import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Featured from '../components/Featured.jsx'
import FavoriteButton from '../components/FavoriteButton.jsx'
import OrderDialog from '../components/OrderDialog.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useCart } from '../context/CartContext.jsx'
import { categories } from '../data/categories.js'
import { products } from '../data/products.js'
import { usePageMeta } from '../hooks/usePageMeta.js'
import { gameImage, money } from '../utils.js'

function AddToCart({ productId, onOrderClick }) {
  const { user } = useAuth()
  const cart = useCart()
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState(null)

  async function handleClick() {
    if (!user) {
      setStatus({ type: 'login' })
      return
    }
    setBusy(true)
    try {
      await cart.add(productId)
      setStatus({ type: 'added' })
    } catch (error) {
      setStatus({ type: 'error', message: error.message })
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <div className="product-actions">
        <button className="button" type="button" disabled={busy} onClick={handleClick}>В корзину</button>
        <Link className="button outline" to={`/order?id=${productId}`} onClick={onOrderClick}>Оставить заявку</Link>
      </div>
      <p className="form-status" role="status">
        {status?.type === 'login' && <>Чтобы добавить игру в корзину, <Link to="/account">войдите в личный кабинет</Link>.</>}
        {status?.type === 'added' && <>Игра добавлена в корзину. <Link to="/cart">Перейти в корзину</Link></>}
        {status?.type === 'error' && status.message}
      </p>
    </>
  )
}

export default function Product() {
  const { id } = useParams()
  const product = products.find(item => item.id === id)
  const [dialogOpen, setDialogOpen] = useState(false)

  usePageMeta(
    product ? product.name : 'Игра не найдена',
    product ? `${product.name} — ${product.description} Цена ${money.format(product.price)}.` : undefined,
  )

  if (!product) {
    return (
      <div className="wrap section">
        <h1>Игра не найдена</h1>
        <Link className="button" to="/catalog">Вернуться в каталог</Link>
      </div>
    )
  }

  function openDialog(event) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    setDialogOpen(true)
  }

  return (
    <>
      <div className="wrap section">
        <nav className="breadcrumbs" aria-label="Хлебные крошки">
          <Link to="/">Главная</Link> / <Link to="/catalog">Каталог</Link> / <span>{product.name}</span>
        </nav>
        <article className="product-details">
          <div className="detail-media">
            <img src={gameImage(product.id)} alt={product.alt} width="480" height="480" />
            <FavoriteButton product={product} />
          </div>
          <div>
            <p className="eyebrow">{categories[product.category]}</p>
            <h1>{product.name}</h1>
            <p className="lead">{product.description}</p>
            <p className="detail-price">{money.format(product.price)}</p>
            <div className="table-wrapper" tabIndex={0} role="region" aria-label="Характеристики игры">
              <table className="product-table">
                <caption>Характеристики</caption>
                <thead>
                  <tr><th scope="col">Параметр</th><th scope="col">Значение</th></tr>
                </thead>
                <tbody>
                  <tr><th scope="row">Игроков</th><td>{product.players}</td></tr>
                  <tr><th scope="row">Длительность партии</th><td>{product.minutes} мин</td></tr>
                  <tr><th scope="row">Возраст</th><td>{product.age}+</td></tr>
                </tbody>
              </table>
            </div>
            <AddToCart key={product.id} productId={product.id} onOrderClick={openDialog} />
          </div>
        </article>
        <OrderDialog open={dialogOpen} onClose={() => setDialogOpen(false)} gameId={product.id} />
      </div>
      <section className="band">
        <div className="wrap section">
          <div className="section-heading">
            <h2>Ещё игры в каталоге</h2>
            <Link className="button outline" to="/catalog">Весь каталог</Link>
          </div>
          <Featured games={products.filter(item => item.id !== product.id).slice(0, 8)} />
        </div>
      </section>
    </>
  )
}
