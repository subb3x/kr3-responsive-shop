import { useState } from 'react'
import { categories } from '../data/categories.js'
import SearchSuggest from './SearchSuggest.jsx'

const emptyDraft = { search: '', category: '', min: '', max: '' }

export default function Filters({ initial, onApply, onReset }) {
  const [draft, setDraft] = useState(initial)
  const [suggestOpen, setSuggestOpen] = useState(false)

  const set = name => event => setDraft(current => ({ ...current, [name]: event.target.value }))

  return (
    <form
      className="filters-form"
      onSubmit={event => {
        event.preventDefault()
        setSuggestOpen(false)
        onApply(draft)
      }}
      onReset={event => {
        event.preventDefault()
        setSuggestOpen(false)
        setDraft(emptyDraft)
        onReset()
      }}
    >
      <label htmlFor="game-search">Название</label>
      <SearchSuggest
        id="game-search"
        value={draft.search}
        onChange={search => setDraft(current => ({ ...current, search }))}
        open={suggestOpen}
        onOpenChange={setSuggestOpen}
      />
      <label htmlFor="game-category">Категория</label>
      <select id="game-category" name="category" value={draft.category} onChange={set('category')}>
        <option value="">Все категории</option>
        {Object.entries(categories).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
      </select>
      <fieldset>
        <legend>Цена, ₽</legend>
        <div className="filter-prices">
          <div className="form-field">
            <label htmlFor="price-min">От</label>
            <input id="price-min" name="min" type="number" min="0" placeholder="0" value={draft.min} onChange={set('min')} />
          </div>
          <div className="form-field">
            <label htmlFor="price-max">До</label>
            <input id="price-max" name="max" type="number" min="0" placeholder="5000" value={draft.max} onChange={set('max')} />
          </div>
        </div>
      </fieldset>
      <button type="submit" className="button">Применить</button>
      <button type="reset" className="button outline">Сбросить</button>
    </form>
  )
}
