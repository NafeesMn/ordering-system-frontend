import { apiClient } from './apiClient'
import type { Payment, SandboxPaymentOutcome } from '@/types/payment'

export async function initiatePayment(orderNumber: string): Promise<Payment> {
  const { data } = await apiClient.post<Payment>(`/orders/${orderNumber}/payments`)
  return data
}

export async function fetchPayment(paymentId: string): Promise<Payment> {
  const { data } = await apiClient.get<Payment>(`/payments/${paymentId}`)
  return data
}

export async function simulateSandboxPayment(
  providerTransactionId: string,
  outcome: SandboxPaymentOutcome,
): Promise<Payment> {
  const { data } = await apiClient.post<Payment>(
    `/sandbox/payments/${providerTransactionId}/${outcome}`,
  )
  return data
}
