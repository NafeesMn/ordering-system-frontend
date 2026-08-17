import { apiClient } from './apiClient'
import type { Cart } from '@/types/cart'

export async function fetchCart(): Promise<Cart> {
  const { data } = await apiClient.get<Cart>('/cart')
  return data
}

export async function addCartItem(productId: string, quantity: number): Promise<Cart> {
  const { data } = await apiClient.post<Cart>('/cart/items', { productId, quantity })
  return data
}

export async function updateCartItem(itemId: string, quantity: number): Promise<Cart> {
  const { data } = await apiClient.put<Cart>(`/cart/items/${itemId}`, { quantity })
  return data
}

export async function removeCartItem(itemId: string): Promise<Cart> {
  const { data } = await apiClient.delete<Cart>(`/cart/items/${itemId}`)
  return data
}
