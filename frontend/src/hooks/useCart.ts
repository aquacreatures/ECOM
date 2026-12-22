import { useEffect, useMemo, useState } from 'react'
import type { Product } from '../data/products'

const readStoredValue = <T,>(key: string, fallback: T): T => {
  const saved = window.localStorage.getItem(key)
  if (!saved) return fallback
  try { return JSON.parse(saved) as T } catch { return fallback }
}

export function useCart(products: Product[]) {
  const [cart, setCart] = useState<Record<number, number>>(() =>
    readStoredValue('verdant-cart', {}),
  )

  useEffect(() => {
    window.localStorage.setItem('verdant-cart', JSON.stringify(cart))
  }, [cart])

  const cartItems = useMemo(
    () =>
      Object.entries(cart)
        .map(([id, quantity]) => {
          const product = products.find((item) => item.id === Number(id))
          return product && quantity > 0 ? { ...product, quantity } : null
        })
        .filter(Boolean) as Array<Product & { quantity: number }>,
    [cart, products],
  )

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0)
  const shipping = subtotal > 0 ? 199 : 0
  const tax = Math.round(subtotal * 0.05)
  const total = subtotal + shipping + tax

  const addToCart = (product: Product, quantity = 1) => {
    if (product.stock <= 0 || quantity <= 0) return
    setCart((current) => ({
      ...current,
      [product.id]: Math.min(product.stock, (current[product.id] ?? 0) + quantity),
    }))
  }

  const adjustQuantity = (productId: number, delta: number) => {
    setCart((current) => {
      const nextQuantity = (current[productId] ?? 0) + delta
      if (nextQuantity <= 0) {
        const { [productId]: _removed, ...rest } = current
        return rest
      }
      const product = products.find((item) => item.id === productId)
      return { ...current, [productId]: Math.min(nextQuantity, product?.stock ?? nextQuantity) }
    })
  }

  const removeFromCart = (productId: number) => {
    setCart((current) => {
      const { [productId]: _removed, ...rest } = current
      return rest
    })
  }

  const clearCart = () => setCart({})

  return {
    cart,
    cartItems,
    subtotal,
    itemCount,
    shipping,
    tax,
    total,
    addToCart,
    adjustQuantity,
    removeFromCart,
    clearCart,
  }
}
