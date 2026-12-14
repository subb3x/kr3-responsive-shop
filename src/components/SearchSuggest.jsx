import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'
import { useDebounce } from '../hooks/useDebounce.js'

export default function SearchSuggest({ id, value, onChange, open, onOpenChange }) {
  const [result, setResult] = useState({ query: '', items: [] })
  const fieldRef = useRef(null)
  const inputRef = useRef(null)
  const query = useDebounce(value.trim(), 200)

  useEffect(() => {
    if (!query) return undefined
    const controller = new AbortController()
    api(`/search?q=${encodeURIComponent(query)}`, 'GET', undefined, controller.signal)
      .then(items => setResult({ query, items }))
      .catch(error => error.name !== 'AbortError' && setResult({ query, items: [] }))
    return () => controller.abort()
  }, [query])

  const items = query && result.query === query ? result.items : []
  const visible = open && items.length > 0 && value.trim() !== ''

  function handleKeyDown(event) {
    const links = [...fieldRef.current.querySelectorAll('.search-suggestions a')]
    const index = links.indexOf(document.activeElement)
    if (event.key === 'Escape') {
      onOpenChange(false)
      inputRef.current.focus()
    } else if (event.key === 'ArrowDown' && links.length && visible) {
      event.preventDefault()
      links[Math.min(index + 1, links.length - 1)].focus()
    } else if (event.key === 'ArrowUp' && index >= 0) {
      event.preventDefault()
      ;(links[index - 1] ?? inputRef.current).focus()
    }
  }

  return (
    <div
      className="search-field"
      ref={fieldRef}
      onKeyDown={handleKeyDown}
      onBlur={event => !fieldRef.current.contains(event.relatedTarget) && onOpenChange(false)}
    >
      <input
        id={id}
        name="search"
        type="search"
        placeholder="Например, Манчкин"
        autoComplete="off"
        aria-controls={`${id}-suggestions`}
        ref={inputRef}
        value={value}
        onChange={event => {
          onChange(event.target.value)
          onOpenChange(true)
        }}
      />
      <ul
        className="search-suggestions"
        id={`${id}-suggestions`}
        aria-label="Подсказки"
        hidden={!visible}
        onMouseDown={event => event.preventDefault()}
      >
        {items.map(item => (
          <li key={item.id}>
            <Link to={`/product/${item.id}`}>
              {item.name}
              <span>{item.priceText}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
