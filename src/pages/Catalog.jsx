import { useLocation } from 'react-router-dom'
import CatalogView from '../components/CatalogView.jsx'

export default function Catalog() {
  const { search } = useLocation()
  return (
    <CatalogView
      key={search}
      heading="Каталог игр"
      documentTitle="Каталог игр"
      description="Каталог настольных игр TableWorld: семейные игры, игры для компании, стратегии, дополнения и классические карты. Фильтр по названию, категории и цене."
    />
  )
}
