import { createPinia } from 'pinia'
import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { fetchPayment, processBayarcashReturn } from '@/api/payment.api'
import type { PaymentStatus } from '@/types/order'
import type { Payment } from '@/types/payment'
import PaymentResultView from './PaymentResultView.vue'

const routeState = vi.hoisted(() => ({
  query: {} as Record<string, string | undefined>,
}))

vi.mock('vue-router', async () => {
  const actual = await vi.importActual<typeof import('vue-router')>('vue-router')
  return { ...actual, useRoute: () => routeState }
})

vi.mock('@/api/payment.api', () => ({
  fetchPayment: vi.fn(),
  initiatePayment: vi.fn(),
  processBayarcashReturn: vi.fn(),
}))

const processing: Payment = {
  paymentId: '30000000-0000-0000-0000-000000000001',
  orderNumber: 'ORD-20260819-BAYAR001',
  provider: 'bayarcash',
  providerTransactionId: 'pi_MGWpzp',
  amount: 31.5,
  currency: 'MYR',
  status: 'PROCESSING',
  paymentUrl: 'https://console.bayarcash-sandbox.com/payment-intent/pi_MGWpzp',
  createdAt: '2026-08-19T08:00:00Z',
  updatedAt: '2026-08-19T08:00:00Z',
}

describe('Bayarcash payment result view', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.clearAllMocks()
    routeState.query = { paymentId: processing.paymentId }
  })

  afterEach(() => {
    vi.clearAllTimers()
    vi.useRealTimers()
  })

  it('ignores an unsigned provider-returned status and renders backend-authoritative state', async () => {
    routeState.query = {
      paymentId: processing.paymentId,
      status: '3',
      transaction_id: 'trx_provider_success',
    }
    vi.mocked(fetchPayment).mockResolvedValue(processing)

    const wrapper = mountView()
    await flushPromises()

    expect(fetchPayment).toHaveBeenCalledWith(processing.paymentId)
    expect(wrapper.text()).toContain('Verifying payment')
    expect(wrapper.text()).not.toContain('Payment confirmed')
    expect(wrapper.text()).not.toContain('Test payment environment')
    expect(wrapper.text()).not.toContain('Simulate success')
    wrapper.unmount()
  })

  it('processes a signed success return before displaying the confirmed page', async () => {
    routeState.query = {
      paymentId: processing.paymentId,
      status: '3',
      transaction_id: 'trx_provider_success',
      checksum: 'signed-checksum',
    }
    vi.mocked(processBayarcashReturn).mockResolvedValue({
      providerEventId: 'bayarcash:trx_provider_success:3',
      paymentId: processing.paymentId,
      paymentStatus: 'SUCCESS',
      orderStatus: 'PAYMENT_CONFIRMED',
      duplicate: false,
    })
    vi.mocked(fetchPayment).mockResolvedValue({ ...processing, status: 'SUCCESS' })

    const wrapper = mountView()
    await flushPromises()

    expect(processBayarcashReturn).toHaveBeenCalledWith(routeState.query)
    expect(fetchPayment).toHaveBeenCalledWith(processing.paymentId)
    expect(wrapper.text()).toContain('Payment confirmed')
    wrapper.unmount()
  })

  it('polls through a browser-return and stops when the backend confirms success', async () => {
    vi.mocked(fetchPayment)
      .mockResolvedValueOnce(processing)
      .mockResolvedValueOnce({ ...processing, status: 'SUCCESS' })

    const wrapper = mountView()
    await flushPromises()
    await vi.advanceTimersByTimeAsync(2_500)
    await flushPromises()

    expect(fetchPayment).toHaveBeenCalledTimes(2)
    expect(wrapper.text()).toContain('Payment confirmed')

    await vi.advanceTimersByTimeAsync(10_000)
    expect(fetchPayment).toHaveBeenCalledTimes(2)
    wrapper.unmount()
  })

  it('continues bounded polling after a transient status request failure', async () => {
    vi.mocked(fetchPayment)
      .mockResolvedValueOnce(processing)
      .mockRejectedValueOnce(new Error('temporary network failure'))
      .mockResolvedValueOnce({ ...processing, status: 'SUCCESS' })

    const wrapper = mountView()
    await flushPromises()
    await vi.advanceTimersByTimeAsync(2_500)
    await flushPromises()

    expect(wrapper.text()).toContain('Something unexpected happened')

    await vi.advanceTimersByTimeAsync(2_500)
    await flushPromises()

    expect(fetchPayment).toHaveBeenCalledTimes(3)
    expect(wrapper.text()).toContain('Payment confirmed')
    wrapper.unmount()
  })

  it.each<[PaymentStatus, string]>([
    ['SUCCESS', 'Payment confirmed'],
    ['FAILED', 'Payment failed'],
    ['CANCELLED', 'Payment cancelled'],
    ['REFUNDED', 'Payment refunded'],
  ])('renders the explicit terminal state %s', async (status, title) => {
    vi.mocked(fetchPayment).mockResolvedValue({ ...processing, status })

    const wrapper = mountView()
    await flushPromises()

    expect(wrapper.text()).toContain(title)
    expect(wrapper.text()).not.toContain('Checking automatically')
    wrapper.unmount()
  })

  it('bounds automatic polling and leaves a manual refresh path', async () => {
    vi.mocked(fetchPayment).mockResolvedValue(processing)

    const wrapper = mountView()
    await flushPromises()
    await vi.runAllTimersAsync()
    await flushPromises()

    expect(fetchPayment).toHaveBeenCalledTimes(13)
    expect(wrapper.text()).toContain('Confirmation is taking longer than expected')
    expect(wrapper.text()).toContain('Refresh status')
    wrapper.unmount()
  })

  it('does not contact the API when the internal payment identifier is absent', async () => {
    routeState.query = { status: '3' }

    const wrapper = mountView()
    await flushPromises()

    expect(fetchPayment).not.toHaveBeenCalled()
    expect(wrapper.text()).toContain('missing its payment identifier')
    wrapper.unmount()
  })
})

function mountView() {
  return mount(PaymentResultView, {
    global: {
      plugins: [createPinia()],
      stubs: { RouterLink: true },
    },
  })
}
