import type { Product } from './products'

export type Order = {
  id: string
  orderNumber: string
  createdAt: string
  customer: {
    name: string
    email: string
    phone: string
    city: string
    address: string
    instructions: string
  }
  items: Array<{
    productId: number
    name: string
    price: number
    quantity: number
  }>
  subtotal: number
  discount?: number
  couponCode?: string
  shipping: number
  tax: number
  total: number
  status: 'pending' | 'paid' | 'processing' | 'shipped' | 'delivered' | 'failed' | 'expired' | 'refund_pending' | 'refunded' | 'cancelled'
}

export type CheckoutOrderInput = {
  customer: Order['customer']
  items: Array<Product & { quantity: number }>
  subtotal: number
  shipping: number
  tax: number
  total: number
}
