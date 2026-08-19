import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { fetchPayment, initiatePayment } from '@/api/payment.api'
import type { Payment } from '@/types/payment'
import { usePaymentStore } from './payment.store'

vi.mock('@/api/payment.api', () => ({
  fetchPayment: vi.fn(),
  initiatePayment: vi.fn(),
}))

const processing: Payment = {
  paymentId: '30000000-0000-0000-0000-000000000001',
  orderNumber: 'ORD-20260817-PAYMENT1',
  provider: 'bayarcash',
  providerTransactionId: 'pi_MGWpzp',
  amount: 31.5,
  currency: 'MYR',
  status: 'PROCESSING',
  paymentUrl: 'https://console.bayarcash-sandbox.com/payment-intent/pi_MGWpzp',
  createdAt: '2026-08-17T08:00:00Z',
  updatedAt: '2026-08-17T08:00:00Z',
}

describe('payment store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('initiates payment and keeps the server session as authoritative state', async () => {
    vi.mocked(initiatePayment).mockResolvedValue(processing)
    const store = usePaymentStore()

    expect(await store.initiate(processing.orderNumber)).toEqual(processing)
    expect(initiatePayment).toHaveBeenCalledWith(processing.orderNumber)
    expect(store.current).toEqual(processing)
    expect(store.mutating).toBe(false)
  })

  it('loads payment status without deriving success from the return route', async () => {
    vi.mocked(fetchPayment).mockResolvedValue(processing)
    const store = usePaymentStore()

    expect(await store.load(processing.paymentId)).toBe(true)
    expect(fetchPayment).toHaveBeenCalledWith(processing.paymentId)
    expect(store.current?.status).toBe('PROCESSING')
  })

  it('supports a background status refresh without replacing the page loading state', async () => {
    vi.mocked(fetchPayment).mockResolvedValue({ ...processing, status: 'SUCCESS' })
    const store = usePaymentStore()

    expect(await store.load(processing.paymentId, { background: true })).toBe(true)
    expect(store.loading).toBe(false)
    expect(store.refreshing).toBe(false)
    expect(store.current?.status).toBe('SUCCESS')
  })

  it('rejects a checkout URL outside the documented Bayarcash hosts', async () => {
    vi.mocked(initiatePayment).mockResolvedValue({
      ...processing,
      paymentUrl: 'https://console.bayar.cash.attacker.example/payment-intent/pi_bad',
    })
    const store = usePaymentStore()

    expect(await store.initiate(processing.orderNumber)).toBeNull()
    expect(store.errorMessage).toContain('trusted checkout address')
  })

  it('rejects a production checkout URL in a sandbox-labelled build', async () => {
    vi.mocked(initiatePayment).mockResolvedValue({
      ...processing,
      paymentUrl: 'https://console.bayar.cash/payment-intent/pi_live',
    })
    const store = usePaymentStore()

    expect(await store.initiate(processing.orderNumber)).toBeNull()
    expect(store.errorMessage).toContain('trusted checkout address')
  })

  it('rejects an unexpected provider even when its URL resembles Bayarcash', async () => {
    vi.mocked(initiatePayment).mockResolvedValue({ ...processing, provider: 'sandbox' })
    const store = usePaymentStore()

    expect(await store.initiate(processing.orderNumber)).toBeNull()
    expect(store.errorMessage).toContain('unsupported payment provider')
  })

  it('does not let an older status response overwrite a newer payment', async () => {
    const paymentTwo = {
      ...processing,
      paymentId: '30000000-0000-0000-0000-000000000002',
      orderNumber: 'ORD-20260817-PAYMENT2',
    }
    let resolveFirst!: (payment: Payment) => void
    let resolveSecond!: (payment: Payment) => void
    vi.mocked(fetchPayment)
      .mockImplementationOnce(() => new Promise((resolve) => { resolveFirst = resolve }))
      .mockImplementationOnce(() => new Promise((resolve) => { resolveSecond = resolve }))
    const store = usePaymentStore()

    const firstLoad = store.load(processing.paymentId)
    const secondLoad = store.load(paymentTwo.paymentId)
    resolveSecond(paymentTwo)
    expect(await secondLoad).toBe(true)
    resolveFirst(processing)
    expect(await firstLoad).toBe(false)

    expect(store.current?.paymentId).toBe(paymentTwo.paymentId)
  })

  it('accepts a callback-completed initiation without requiring a checkout URL', async () => {
    const completed: Payment = {
      ...processing,
      providerTransactionId: null,
      paymentUrl: null,
      status: 'SUCCESS',
    }
    vi.mocked(initiatePayment).mockResolvedValue(completed)
    const store = usePaymentStore()

    expect(await store.initiate(processing.orderNumber)).toEqual(completed)
    expect(store.current).toEqual(completed)
    expect(store.errorMessage).toBe('')
  })
})
