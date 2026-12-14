import { useCallback, useEffect, useState } from 'react'

function read(storageName, key, initial) {
  try {
    const raw = window[storageName].getItem(key)
    return raw === null ? initial : JSON.parse(raw)
  } catch {
    return initial
  }
}

export function useLocalStorage(key, initial, storageName = 'localStorage') {
  const [value, setValue] = useState(() => read(storageName, key, initial))

  const set = useCallback(next => {
    setValue(current => {
      const result = typeof next === 'function' ? next(current) : next
      try {
        window[storageName].setItem(key, JSON.stringify(result))
      } catch {
      }
      return result
    })
  }, [key, storageName])

  useEffect(() => {
    if (storageName !== 'localStorage') return undefined
    const onStorage = event => {
      if (event.key === key || event.key === null) setValue(read(storageName, key, initial))
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [key, initial, storageName])

  return [value, set]
}
