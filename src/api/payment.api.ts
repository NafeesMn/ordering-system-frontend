import { apiClient } from './apiClient'
import type { OrderStatus, PaymentStatus } from '@/types/order'
import type { Payment } from '@/types/payment'

export type PaymentReturnParameter = string | null | undefined | readonly (string | null)[]
export type PaymentReturnParameters = Readonly<Record<string, PaymentReturnParameter>>

export interface PaymentWebhookResult {
  providerEventId: string
  paymentId: string
  paymentStatus: PaymentStatus
  orderStatus: OrderStatus
  duplicate: boolean
}

const BAYARCASH_CALLBACK_FIELDS = [
  'record_type',
  'transaction_id',
  'exchange_reference_number',
  'exchange_transaction_id',
  'order_number',
  'currency',
  'amount',
  'payer_name',
  'payer_email',
  'payer_bank_name',
  'status',
  'status_description',
  'datetime',
  'checksum',
] as const

export async function initiatePayment(orderNumber: string): Promise<Payment> {
  const { data } = await apiClient.post<Payment>(`/orders/${orderNumber}/payments`)
  return data
}

export async function fetchPayment(paymentId: string): Promise<Payment> {
  const { data } = await apiClient.get<Payment>(`/payments/${paymentId}`)
  return data
}

export async function processBayarcashReturn(
  parameters: PaymentReturnParameters,
): Promise<PaymentWebhookResult> {
  const payload = new URLSearchParams()
  for (const field of BAYARCASH_CALLBACK_FIELDS) {
    const value = parameters[field]
    if (typeof value === 'string') payload.set(field, value)
  }

  const { data } = await apiClient.post<PaymentWebhookResult>(
    '/webhooks/payments/bayarcash',
    payload.toString(),
    { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } },
  )
  return data
}
