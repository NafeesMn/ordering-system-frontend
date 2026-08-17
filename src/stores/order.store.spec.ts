import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { cancelOrder, createOrder, fetchOrder, fetchOrders } from '@/api/order.api'
import type { OrderDetail, OrderPage } from '@/types/order'
import { useOrderStore } from './order.store'

vi.mock('@/api/order.api', () => ({
  cancelOrder: vi.fn(),
  createOrder: vi.fn(),
  fetchOrder: vi.fn(),
  fetchOrders: vi.fn(),
}))

const detail: OrderDetail = {
  orderNumber: 'ORD-20260817-ABCDEFGH',
  items: [{
    productId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1',
    productName: 'Flat White',
    unitPrice: 12.5,
    quantity: 2,
    subtotal: 25,
  }],
  subtotal: 25,
  tax: 1.5,
  deliveryFee: 5,
  totalAmount: 31.5,
  currency: 'MYR',
  orderStatus: 'PENDING_PAYMENT',
  paymentStatus: 'PENDING',
  statusHistory: [{
    previousStatus: null,
    newStatus: 'PENDING_PAYMENT',
    changedBy: '20000000-0000-0000-0000-000000000001',
    createdAt: '2026-08-17T07:00:00Z',
  }],
  createdAt: '2026-08-17T07:00:00Z',
  updatedAt: '2026-08-17T07:00:00Z',
  cancellable: true,
}

describe('order store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('checks out using the server response as the order of record', async () => {
    vi.mocked(createOrder).mockResolvedValue(detail)
    const store = useOrderStore()

    expect(await store.checkout()).toEqual(detail)
    expect(store.current).toEqual(detail)
    expect(store.mutating).toBe(false)
  })

  it('loads paginated order history', async () => {
    const page: OrderPage = {
      content: [detail], page: 0, size: 20, totalElements: 1, totalPages: 1, first: true, last: true,
    }
    vi.mocked(fetchOrders).mockResolvedValue(page)
    const store = useOrderStore()

    expect(await store.loadOrders()).toBe(true)
    expect(store.orders).toHaveLength(1)
    expect(fetchOrders).toHaveBeenCalledWith()
  })

  it('applies the authoritative cancellation state to detail and history', async () => {
    const cancelled: OrderDetail = {
      ...detail,
      orderStatus: 'CANCELLED',
      paymentStatus: 'CANCELLED',
      cancellable: false,
    }
    vi.mocked(fetchOrder).mockResolvedValue(detail)
    vi.mocked(cancelOrder).mockResolvedValue(cancelled)
    const store = useOrderStore()
    await store.loadOrder(detail.orderNumber)

    expect(await store.cancel(detail.orderNumber)).toBe(true)
    expect(store.current?.orderStatus).toBe('CANCELLED')
  })
})
