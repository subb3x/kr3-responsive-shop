import { useRef, useState } from 'react'
import { products } from '../data/products.js'

const topics = ['Покупка игры', 'Консультация', 'Самовывоз']

function validate(values) {
  const errors = {}
  if (!values.game) errors.game = 'Выберите игру.'
  if (!values.name.trim()) errors.name = 'Введите имя.'
  if (values.phone.replace(/\D/g, '').length < 10) errors.phone = 'Введите телефон полностью, например +7 900 000-00-00.'
  if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = 'Проверьте e-mail: он должен выглядеть как name@example.ru.'
  if (values.date && values.date < new Date().toLocaleDateString('sv')) errors.date = 'Дата связи не может быть в прошлом.'
  if (!values.agreement) errors.agreement = 'Нужно согласие на обработку данных.'
  return errors
}

export default function OrderForm({ idPrefix, gameId = '', className = 'order-form' }) {
  const formRef = useRef(null)
  const [values, setValues] = useState({
    game: gameId, name: '', phone: '', email: '', date: '', topic: topics[0], comment: '', agreement: false,
  })
  const [errors, setErrors] = useState({})
  const [mailto, setMailto] = useState('')

  const id = name => `${idPrefix}-${name}`
  const set = name => event => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value
    setValues(current => ({ ...current, [name]: value }))
  }
  const field = name => ({
    id: id(name),
    name,
    value: values[name],
    onChange: set(name),
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `${id(name)}-error` : undefined,
  })
  const error = name => errors[name] && <p className="field-error" id={`${id(name)}-error`}>{errors[name]}</p>

  function handleSubmit(event) {
    event.preventDefault()
    const found = validate(values)
    setErrors(found)
    const first = Object.keys(found)[0]
    if (first) {
      formRef.current.elements[first].focus()
      return
    }

    const game = products.find(item => item.id === values.game)
    const body = [
      `Игра: ${game.name}`,
      `Имя: ${values.name.trim()}`,
      `Телефон: ${values.phone.trim()}`,
      values.email && `E-mail: ${values.email}`,
      values.date && `Дата связи: ${values.date.split('-').reverse().join('.')}`,
      values.comment.trim() && `Комментарий: ${values.comment.trim()}`,
    ].filter(Boolean).join('\n')
    const link = `mailto:subb3x@gmail.com?subject=${encodeURIComponent(`${values.topic} — ${game.name}`)}&body=${encodeURIComponent(body)}`
    setMailto(link)
    location.href = link
  }

  return (
    <form className={className} ref={formRef} onSubmit={handleSubmit} noValidate>
      <p className="wide form-note">Поля, отмеченные звёздочкой (*), обязательны для заполнения.</p>
      <div className="wide form-field">
        <label htmlFor={id('game')}>Игра *</label>
        <select {...field('game')} required>
          <option value="">Выберите игру</option>
          {products.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
        {error('game')}
      </div>
      <div className="form-field">
        <label htmlFor={id('name')}>Имя *</label>
        <input {...field('name')} autoComplete="given-name" required />
        {error('name')}
      </div>
      <div className="form-field">
        <label htmlFor={id('phone')}>Телефон *</label>
        <input {...field('phone')} type="tel" autoComplete="tel" required />
        {error('phone')}
      </div>
      <div className="form-field">
        <label htmlFor={id('email')}>E-mail</label>
        <input {...field('email')} type="email" autoComplete="email" />
        {error('email')}
      </div>
      <div className="form-field">
        <label htmlFor={id('date')}>Дата связи</label>
        <input {...field('date')} type="date" />
        {error('date')}
      </div>
      <div className="wide form-field">
        <label htmlFor={id('topic')}>Тема *</label>
        <select {...field('topic')} required>
          {topics.map(topic => <option key={topic}>{topic}</option>)}
        </select>
      </div>
      <div className="wide form-field">
        <label htmlFor={id('comment')}>Комментарий</label>
        <textarea {...field('comment')} rows={4} />
      </div>
      <div className="wide checkbox">
        <input
          id={id('agreement')}
          name="agreement"
          type="checkbox"
          checked={values.agreement}
          onChange={set('agreement')}
          aria-invalid={errors.agreement ? true : undefined}
          aria-describedby={errors.agreement ? `${id('agreement')}-error` : undefined}
          required
        />{' '}
        <label htmlFor={id('agreement')}>Я согласен на обработку данных для ответа на заявку *</label>
        {error('agreement')}
      </div>
      <div className="wide"><button className="button" type="submit">Открыть письмо с заявкой</button></div>
      <p className="wide form-status" role="status" hidden={!mailto}>
        Проверьте и отправьте заявку в почтовом приложении. <a href={mailto}>Открыть черновик ещё раз</a>
      </p>
    </form>
  )
}
