import type { Order } from '../data/orders'
import { initialProducts, type Product } from '../data/products'
import { apiRequest } from './api'

export const fetchProducts = async (): Promise<Product[]> => {
  try {
    return await apiRequest<Product[]>('/products')
  } catch (err) {
    console.warn(
      'MongoDB API unavailable — using bundled catalog:',
      err instanceof Error ? err.message : err,
    )
    return initialProducts
  }
}

export const createProduct = async (product: Omit<Product, 'id'>): Promise<Product> => {
  return apiRequest<Product>('/products', {
    method: 'POST',
    body: JSON.stringify(product),
  })
}

export const updateProduct = async (id: number, product: Partial<Product>): Promise<Product> => {
  return apiRequest<Product>(`/products/${id}`, {
    method: 'PUT',
    body: JSON.stringify(product),
  })
}

export const deleteProduct = async (id: number): Promise<void> => {
  await apiRequest(`/products/${id}`, { method: 'DELETE' })
}

export const fetchOrders = async (): Promise<Order[]> => {
  return apiRequest<Order[]>('/orders')
}

export const updateOrderStatus = async (id: string, status: Order['status']): Promise<Order> => {
  return apiRequest<Order>(`/orders/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant' | 'admin'
  senderName?: string
  text: string
  createdAt?: string
}

export interface ChatThread {
  id: string
  sessionId: string
  customerName: string
  customerEmail: string
  status: 'ai' | 'needs_admin' | 'resolved'
  messages: ChatMessage[]
  lastMessageAt: string
}

export const fetchCustomerThread = async (sessionId: string): Promise<ChatThread | null> => {
  return apiRequest<ChatThread | null>(`/chat/${encodeURIComponent(sessionId)}`)
}

export const postCustomerMessage = async (input: {
  sessionId: string
  customerName: string
  customerEmail: string
  text: string
  aiReply?: string
  requestAdmin?: boolean
}): Promise<ChatThread> => {
  return apiRequest<ChatThread>('/chat/message', {
    method: 'POST',
    body: JSON.stringify(input),
  })
}

export const fetchAllChatThreads = async (): Promise<ChatThread[]> => {
  return apiRequest<ChatThread[]>('/chat')
}

export const postAdminReply = async (
  sessionId: string,
  text: string,
  status: 'needs_admin' | 'resolved' = 'needs_admin',
): Promise<ChatThread> => {
  return apiRequest<ChatThread>(`/chat/${encodeURIComponent(sessionId)}/reply`, {
    method: 'POST',
    body: JSON.stringify({ text, status }),
  })
}

export const updateChatThreadStatus = async (
  sessionId: string,
  status: ChatThread['status'],
): Promise<ChatThread> => {
  return apiRequest<ChatThread>(`/chat/${encodeURIComponent(sessionId)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })
}

export interface Coupon {
  id: string
  code: string
  discountPct: number
  minOrder: number
  active: boolean
  usageCount: number
  createdAt: string
}

export interface CustomerRecord {
  id: string
  fullName: string
  email: string
  phone: string
  orderCount: number
  totalSpent: number
  createdAt: string
}

export interface NewsletterSubscriber {
  id: string
  email: string
  createdAt: string
}

export const validateCoupon = async (code: string, subtotal: number) => {
  return apiRequest<{ code: string; discountPct: number; discountAmount: number }>('/coupons/validate', {
    method: 'POST',
    body: JSON.stringify({ code, subtotal }),
  })
}

export const fetchCoupons = async (): Promise<Coupon[]> => {
  return apiRequest<Coupon[]>('/coupons')
}

export const createCoupon = async (input: {
  code: string
  discountPct: number
  minOrder: number
}): Promise<Coupon> => {
  return apiRequest<Coupon>('/coupons', {
    method: 'POST',
    body: JSON.stringify(input),
  })
}

export const toggleCoupon = async (id: string, active: boolean): Promise<Coupon> => {
  return apiRequest<Coupon>(`/coupons/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ active }),
  })
}

export const deleteCoupon = async (id: string): Promise<void> => {
  await apiRequest(`/coupons/${id}`, { method: 'DELETE' })
}

export const fetchCustomersAndSubscribers = async (): Promise<{
  customers: CustomerRecord[]
  subscribers: NewsletterSubscriber[]
}> => {
  return apiRequest('/customers')
}
