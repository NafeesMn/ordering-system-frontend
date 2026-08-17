import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  createAdminCategory,
  fetchAdminCategories,
  fetchAdminDashboard,
  fetchAdminOrder,
  fetchAdminOrders,
  fetchAdminProducts,
  updateAdminOrderStatus,
} from '@/api/admin.api'
import type { AdminDashboard, AdminOrderDetail, AdminOrderSummary } from '@/types/admin'
import { useAdminCategoryStore } from './adminCategory.store'
import { useAdminDashboardStore } from './adminDashboard.store'
import { useAdminOrderStore } from './adminOrder.store'
import { useAdminProductStore } from './adminProduct.store'

vi.mock('@/api/admin.api', () => ({
  createAdminCategory: vi.fn(),
  fetchAdminCategories: vi.fn(),
  fetchAdminDashboard: vi.fn(),
  fetchAdminOrder: vi.fn(),
  fetchAdminOrders: vi.fn(),
  fetchAdminProducts: vi.fn(),
  updateAdminCategory: vi.fn(),
  updateAdminCategoryStatus: vi.fn(),
  createAdminProduct: vi.fn(),
  updateAdminProduct: vi.fn(),
  updateAdminProductStatus: vi.fn(),
  updateAdminOrderStatus: vi.fn(),
}))

const order: AdminOrderSummary = {
  orderNumber: 'ORD-1', customerId: 'user-1', customerName: 'Amina', customerEmail: 'amina@example.com',
  totalAmount: 28, currency: 'MYR', orderStatus: 'PAYMENT_CONFIRMED', paymentStatus: 'SUCCESS',
  createdAt: '2026-08-17T08:00:00Z',
}

const detail: AdminOrderDetail = {
  ...order, items: [], subtotal: 28, tax: 0, deliveryFee: 0, history: [],
  updatedAt: order.createdAt, nextStatus: 'PREPARING',
}

const emptyPage = { content: [], page: 0, size: 20, totalElements: 0, totalPages: 0, first: true, last: true }

describe('Phase 6 admin stores', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('loads dashboard metrics', async () => {
    const dashboard: AdminDashboard = { totalOrders: 4, completedOrders: 2, pendingOrders: 1, revenue: 90, currency: 'MYR', recentOrders: [order], topSellingProducts: [] }
    vi.mocked(fetchAdminDashboard).mockResolvedValue(dashboard)
    const store = useAdminDashboardStore()
    expect(await store.load()).toBe(true)
    expect(store.dashboard?.completedOrders).toBe(2)
  })

  it('creates a normalized category and reloads the page', async () => {
    vi.mocked(fetchAdminCategories).mockResolvedValue(emptyPage)
    vi.mocked(createAdminCategory).mockResolvedValue({ categoryId: 'cat-1', name: 'Desserts', description: null, status: 'ACTIVE' })
    const store = useAdminCategoryStore()
    expect(await store.save(null, ' Desserts ', ' ')).toBe(true)
    expect(createAdminCategory).toHaveBeenCalledWith({ name: 'Desserts', description: null })
    expect(fetchAdminCategories).toHaveBeenCalled()
  })

  it('passes product search and status filters to the API', async () => {
    vi.mocked(fetchAdminProducts).mockResolvedValue(emptyPage)
    const store = useAdminProductStore()
    store.search = ' tart '
    store.status = 'INACTIVE'
    await store.load(2)
    expect(fetchAdminProducts).toHaveBeenCalledWith(2, 20, 'tart', 'INACTIVE')
  })

  it('advances only to the server-provided next order status', async () => {
    vi.mocked(fetchAdminOrder).mockResolvedValue(detail)
    vi.mocked(updateAdminOrderStatus).mockResolvedValue({ ...detail, orderStatus: 'PREPARING', nextStatus: 'READY' })
    const store = useAdminOrderStore()
    await store.loadOne('ORD-1')
    expect(await store.advance()).toBe(true)
    expect(updateAdminOrderStatus).toHaveBeenCalledWith('ORD-1', 'PREPARING')
    expect(store.current?.nextStatus).toBe('READY')
  })
})
