import { createPinia } from 'pinia'
import { flushPromises, mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { fetchOrder } from '@/api/order.api'
import { initiatePayment } from '@/api/payment.api'
import type { OrderDetail } from '@/types/order'
import type { Payment } from '@/types/payment'
import { navigateToExternalUrl } from '@/utils/navigation'
import OrderDetailView from './OrderDetailView.vue'

const routeState = vi.hoisted(() => ({
  params: { orderNumber: 'ORD-20260819-BAYAR001' },
}))

vi.mock('vue-router', async () => {
  const actual = await vi.importActual<typeof import('vue-router')>('vue-router')
  return { ...actual, useRoute: () => routeState }
})

vi.mock('@/api/order.api', () => ({
  cancelOrder: vi.fn(),
  createOrder: vi.fn(),
  fetchOrder: vi.fn(),
  fetchOrders: vi.fn(),
}))

vi.mock('@/api/payment.api', () => ({
  fetchPayment: vi.fn(),
  initiatePayment: vi.fn(),
}))

vi.mock('@/utils/navigation', () => ({
  navigateToExternalUrl: vi.fn(),
}))

const order: OrderDetail = {
  orderNumber: routeState.params.orderNumber,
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
    createdAt: '2026-08-19T07:00:00Z',
  }],
  createdAt: '2026-08-19T07:00:00Z',
  updatedAt: '2026-08-19T07:00:00Z',
  cancellable: true,
}

const payment: Payment = {
  paymentId: '30000000-0000-0000-0000-000000000001',
  orderNumber: order.orderNumber,
  provider: 'bayarcash',
  providerTransactionId: 'pi_MGWpzp',
  amount: order.totalAmount,
  currency: order.currency,
  status: 'PROCESSING',
  paymentUrl: 'https://console.bayarcash-sandbox.com/payment-intent/pi_MGWpzp',
  createdAt: '2026-08-19T08:00:00Z',
  updatedAt: '2026-08-19T08:00:00Z',
}

describe('Bayarcash order payment initiation', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(fetchOrder).mockResolvedValue(order)
  })

  it('redirects only to the trusted Bayarcash URL returned by the backend', async () => {
    vi.mocked(initiatePayment).mockResolvedValue(payment)
    const wrapper = mountView()
    await flushPromises()

    await wrapper.get('.primary-button').trigger('click')
    await flushPromises()

    expect(initiatePayment).toHaveBeenCalledWith(order.orderNumber)
    expect(navigateToExternalUrl).toHaveBeenCalledWith(payment.paymentUrl)
    expect(fetchOrder).toHaveBeenCalledTimes(1)
    wrapper.unmount()
  })

  it('blocks an unsafe checkout URL and explains the failure', async () => {
    vi.mocked(initiatePayment).mockResolvedValue({
      ...payment,
      paymentUrl: 'https://console.bayar.cash.attacker.example/payment-intent/pi_bad',
    })
    const wrapper = mountView()
    await flushPromises()

    await wrapper.get('.primary-button').trigger('click')
    await flushPromises()

    expect(navigateToExternalUrl).not.toHaveBeenCalled()
    expect(wrapper.text()).toContain('trusted checkout address')
    expect(fetchOrder).toHaveBeenCalledTimes(2)
    wrapper.unmount()
  })

  it('reloads the order instead of redirecting when a callback wins the initiation race', async () => {
    const confirmedOrder: OrderDetail = {
      ...order,
      orderStatus: 'PAYMENT_CONFIRMED',
      paymentStatus: 'SUCCESS',
      cancellable: false,
    }
    vi.mocked(fetchOrder)
      .mockResolvedValueOnce(order)
      .mockResolvedValueOnce(confirmedOrder)
    vi.mocked(initiatePayment).mockResolvedValue({
      ...payment,
      providerTransactionId: null,
      paymentUrl: null,
      status: 'SUCCESS',
    })
    const wrapper = mountView()
    await flushPromises()

    await wrapper.get('.primary-button').trigger('click')
    await flushPromises()

    expect(navigateToExternalUrl).not.toHaveBeenCalled()
    expect(fetchOrder).toHaveBeenCalledTimes(2)
    expect(wrapper.text()).toContain('Payment confirmed')
    wrapper.unmount()
  })
})

function mountView() {
  return mount(OrderDetailView, {
    global: {
      plugins: [createPinia()],
      stubs: { RouterLink: true },
    },
  })
}
