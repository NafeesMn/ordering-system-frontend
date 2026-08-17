import type { PaymentStatus } from './order'

export interface Payment {
  paymentId: string
  orderNumber: string
  provider: string
  providerTransactionId: string | null
  amount: number
  currency: string
  status: PaymentStatus
  paymentUrl: string | null
  createdAt: string
  updatedAt: string
}

export type SandboxPaymentOutcome = 'success' | 'failure'
