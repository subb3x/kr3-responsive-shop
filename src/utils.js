export const money = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  maximumFractionDigits: 0,
})

export const asset = path => `${import.meta.env.BASE_URL}${path}`

export const gameImage = id => asset(`images/games/${id}.webp`)
