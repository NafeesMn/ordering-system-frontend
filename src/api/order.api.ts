import { apiClient } from './apiClient'
import type { OrderDetail, OrderPage } from '@/types/order'

export async function createOrder(): Promise<OrderDetail> {
  const { data } = await apiClient.post<OrderDetail>('/orders')
  return data
}

export async function fetchOrders(page = 0, size = 20): Promise<OrderPage> {
  const { data } = await apiClient.get<OrderPage>('/orders', { params: { page, size } })
  return data
}

export async function fetchOrder(orderNumber: string): Promise<OrderDetail> {
  const { data } = await apiClient.get<OrderDetail>(`/orders/${orderNumber}`)
  return data
}

export async function cancelOrder(orderNumber: string): Promise<OrderDetail> {
  const { data } = await apiClient.post<OrderDetail>(`/orders/${orderNumber}/cancel`)
  return data
}
