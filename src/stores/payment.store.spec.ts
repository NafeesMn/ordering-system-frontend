import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { fetchPayment, initiatePayment, simulateSandboxPayment } from '@/api/payment.api'
import type { Payment } from '@/types/payment'
import { usePaymentStore } from './payment.store'

vi.mock('@/api/payment.api', () => ({
  fetchPayment: vi.fn(),
  initiatePayment: vi.fn(),
  simulateSandboxPayment: vi.fn(),
}))

const processing: Payment = {
  paymentId: '30000000-0000-0000-0000-000000000001',
  orderNumber: 'ORD-20260817-PAYMENT1',
  provider: 'sandbox',
  providerTransactionId: 'txn_payment1',
  amount: 31.5,
  currency: 'MYR',
  status: 'PROCESSING',
  paymentUrl: 'http://localhost:5173/payment/result?paymentId=30000000-0000-0000-0000-000000000001',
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

  it('applies the provider-simulated webhook result returned by the server', async () => {
    const success: Payment = { ...processing, status: 'SUCCESS' }
    vi.mocked(simulateSandboxPayment).mockResolvedValue(success)
    const store = usePaymentStore()

    expect(await store.simulate('txn_payment1', 'success')).toBe(true)
    expect(simulateSandboxPayment).toHaveBeenCalledWith('txn_payment1', 'success')
    expect(store.current?.status).toBe('SUCCESS')
  })
})
