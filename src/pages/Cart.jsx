import { useEffect, useEffectEvent, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useCart } from '../context/CartContext.jsx'
import { useDebounce } from '../hooks/useDebounce.js'
import { usePageMeta } from '../hooks/usePageMeta.js'

function validQuantity(text) {
  const number = Number(text)
  return text.trim() !== '' && Number.isInteger(number) && number >= 1 && number <= 99
}

function CartRow({ item, onQuantity, onRemove }) {
  const [draft, setDraft] = useState(String(item.quantity))
  const settled = useDebounce(draft, 500)
  const valid = validQuantity(draft)

  const [seenQuantity, setSeenQuantity] = useState(item.quantity)
  if (item.quantity !== seenQuantity) {
    setSeenQuantity(item.quantity)
    setDraft(String(item.quantity))
  }

  const commit = useEffectEvent(text => {
    if (validQuantity(text) && Number(text) !== item.quantity) onQuantity(item.id, Number(text))
  })
  useEffect(() => commit(settled), [settled])

  const inputId = `quantity-${item.id}`
  return (
    <tr>
      <th scope="row"><Link to={`/product/${item.id}`}>{item.name}</Link></th>
      <td>{item.priceText}</td>
      <td>
        <label className="sr-only" htmlFor={inputId}>Количество: {item.name}</label>
        <input
          id={inputId}
          type="number"
          min="1"
          max="99"
          value={draft}
          aria-invalid={valid ? undefined : true}
          aria-describedby={valid ? undefined : `${inputId}-error`}
          onChange={event => setDraft(event.target.value)}
        />
        {!valid && <p className="field-error" id={`${inputId}-error`}>Целое число от 1 до 99.</p>}
      </td>
      <td>{item.sumText}</td>
      <td>
        <button
          type="button"
          className="button outline"
          aria-label={`Удалить из корзины: ${item.name}`}
          onClick={() => onRemove(item.id)}
        >
          Удалить
        </button>
      </td>
    </tr>
  )
}

export default function Cart() {
  usePageMeta('Корзина', 'Корзина покупателя TableWorld: выбранные настольные игры, количество, скидка и итоговая сумма заказа.')
  const { user, checking } = useAuth()
  const { cart, error, setQuantity, remove } = useCart()
  const [actionError, setActionError] = useState('')

  async function run(request) {
    try {
      await request()
      setActionError('')
    } catch (err) {
      setActionError(err.message)
    }
  }

  const items = user && cart ? cart.items : []

  let message
  if (checking || (user && !cart && !error)) message = 'Загружаем корзину…'
  else if (!user) message = <>Корзина доступна после входа. <Link to="/account">Войти в личный кабинет</Link></>
  else if (actionError || error) message = actionError || error
  else message = items.length ? cart.summary : 'Корзина пуста. Добавьте игры на странице товара.'

  return (
    <section className="wrap section cart-page" aria-labelledby="cart-title">
      <nav className="breadcrumbs" aria-label="Хлебные крошки">
        <Link to="/">Главная</Link> / <Link to="/catalog">Каталог</Link> / <span>Корзина</span>
      </nav>
      <h1 id="cart-title">Корзина</h1>
      <p className="lead" role="status">{message}</p>
      <div hidden={items.length === 0}>
        <div className="table-wrapper" tabIndex={0} role="region" aria-labelledby="cart-caption">
          <table className="product-table cart-table">
            <caption id="cart-caption">Игры в корзине</caption>
            <thead>
              <tr>
                <th scope="col">Игра</th>
                <th scope="col">Цена</th>
                <th scope="col">Количество</th>
                <th scope="col">Сумма</th>
                <th scope="col"><span className="sr-only">Действие</span></th>
              </tr>
            </thead>
            <tbody>
              {items.map(item => (
                <CartRow
                  key={item.id}
                  item={item}
                  onQuantity={(id, quantity) => run(() => setQuantity(id, quantity))}
                  onRemove={id => run(() => remove(id))}
                />
              ))}
            </tbody>
          </table>
        </div>
        {cart && (
          <dl className="panel cart-totals">
            <dt>Сумма</dt><dd>{cart.totalText}</dd>
            <dt>Скидка</dt>
            <dd>
              {cart.discountPercent
                ? `${cart.discountPercent} % (−${cart.discountText})`
                : 'нет (скидка 5 % от 5 000 ₽, 10 % от 10 000 ₽)'}
            </dd>
            <dt>Итого</dt><dd>{cart.finalTotalText}</dd>
          </dl>
        )}
        <Link className="button" to="/order">Оформить заявку</Link>
      </div>
    </section>
  )
}
