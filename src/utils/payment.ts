import type { PaymentStatus } from '@/types/order'

const BAYARCASH_CHECKOUT_HOSTS = new Set([
  'console.bayarcash-sandbox.com',
  'console.bayar.cash',
])

const TERMINAL_PAYMENT_STATUSES = new Set<PaymentStatus>([
  'SUCCESS',
  'FAILED',
  'CANCELLED',
  'REFUNDED',
])

export function isBayarcashProvider(provider: string): boolean {
  return provider.trim().toLowerCase() === 'bayarcash'
}

export function isTerminalPaymentStatus(status: PaymentStatus): boolean {
  return TERMINAL_PAYMENT_STATUSES.has(status)
}

export function isTrustedBayarcashCheckoutUrl(value: string | null): value is string {
  if (!value) return false

  try {
    const url = new URL(value)
    return (
      url.protocol === 'https:' &&
      BAYARCASH_CHECKOUT_HOSTS.has(url.hostname.toLowerCase()) &&
      (url.port === '' || url.port === '443') &&
      url.username === '' &&
      url.password === ''
    )
  } catch {
    return false
  }
}
