import { createPinia, setActivePinia } from 'pinia'
import { createMemoryHistory } from 'vue-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { refreshSession } from '@/api/auth.api'
import { useAuthStore } from '@/stores/auth.store'
import type { AuthUser } from '@/types/auth'
import { createAppRouter } from './index'

vi.mock('@/api/auth.api', () => ({
  login: vi.fn(),
  logout: vi.fn(),
  refreshSession: vi.fn(),
  register: vi.fn(),
}))

const customer: AuthUser = {
  publicId: '20000000-0000-0000-0000-000000000001',
  email: 'customer@example.com',
  name: 'Demo Customer',
  roles: ['ROLE_CUSTOMER'],
}

describe('route guards', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('redirects an unauthenticated visitor to login with the intended route', async () => {
    vi.mocked(refreshSession).mockRejectedValue(new Error('no cookie'))
    const router = createAppRouter(createMemoryHistory())

    await router.push('/orders')
    await router.isReady()

    expect(router.currentRoute.value.name).toBe('login')
    expect(router.currentRoute.value.query.redirect).toBe('/orders')
  })

  it('prevents a customer from entering an admin route', async () => {
    const store = useAuthStore()
    store.$patch({ accessToken: 'customer-token', user: customer, initialized: true })
    const router = createAppRouter(createMemoryHistory())

    await router.push('/admin')

    expect(router.currentRoute.value.name).toBe('products')
  })

  it('allows an administrator into an admin route', async () => {
    const store = useAuthStore()
    store.$patch({
      accessToken: 'admin-token',
      initialized: true,
      user: { ...customer, roles: ['ROLE_ADMIN'] },
    })
    const router = createAppRouter(createMemoryHistory())

    await router.push('/admin')

    expect(router.currentRoute.value.name).toBe('admin')
  })

  it('allows only administrators into inventory management', async () => {
    const store = useAuthStore()
    const router = createAppRouter(createMemoryHistory())

    store.$patch({ accessToken: 'customer-token', user: customer, initialized: true })
    await router.push('/admin/inventory')
    expect(router.currentRoute.value.name).toBe('products')

    store.$patch({ accessToken: 'admin-token', user: { ...customer, roles: ['ROLE_ADMIN'] } })
    await router.push('/admin/inventory')
    expect(router.currentRoute.value.name).toBe('admin-inventory')
  })

  it.each([
    ['/admin/products', 'admin-products'],
    ['/admin/categories', 'admin-categories'],
    ['/admin/orders', 'admin-orders'],
    ['/admin/orders/ORD-1', 'admin-order-detail'],
  ])('protects the Phase 6 admin route %s', async (path, routeName) => {
    const store = useAuthStore()
    const router = createAppRouter(createMemoryHistory())
    store.$patch({ accessToken: 'customer-token', user: { ...customer, roles: ['ROLE_CUSTOMER'] }, initialized: true })
    await router.push(path)
    expect(router.currentRoute.value.name).toBe('products')
    store.$patch({ accessToken: 'admin-token', user: { ...customer, roles: ['ROLE_ADMIN'] } })
    await router.push(path)
    expect(router.currentRoute.value.name).toBe(routeName)
  })

  it('protects the payment result route and allows an authenticated customer', async () => {
    const providerReturn = '/payment/result?paymentId=payment-1&status=3&transaction_id=trx-1'
    vi.mocked(refreshSession).mockRejectedValue(new Error('no cookie'))
    const anonymousRouter = createAppRouter(createMemoryHistory())
    await anonymousRouter.push(providerReturn)
    expect(anonymousRouter.currentRoute.value.name).toBe('login')
    expect(anonymousRouter.currentRoute.value.query.redirect).toBe(providerReturn)

    const store = useAuthStore()
    store.$patch({ accessToken: 'customer-token', user: customer, initialized: true })
    const customerRouter = createAppRouter(createMemoryHistory())
    await customerRouter.push(providerReturn)
    expect(customerRouter.currentRoute.value.name).toBe('payment-result')
  })
})
