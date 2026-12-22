import { useEffect, useState } from 'react'

const readStoredValue = <T,>(key: string, fallback: T): T => {
  const saved = window.localStorage.getItem(key)
  if (!saved) return fallback
  try { return JSON.parse(saved) as T } catch { return fallback }
}

export function useFavorites() {
  const [favorites, setFavorites] = useState<number[]>(() =>
    readStoredValue('verdant-favorites', []),
  )

  useEffect(() => {
    window.localStorage.setItem('verdant-favorites', JSON.stringify(favorites))
  }, [favorites])

  const toggleFavorite = (productId: number) => {
    setFavorites((current) =>
      current.includes(productId)
        ? current.filter((id) => id !== productId)
        : [...current, productId],
    )
  }

  const isFavorite = (productId: number) => favorites.includes(productId)

  return { favorites, toggleFavorite, isFavorite }
}
