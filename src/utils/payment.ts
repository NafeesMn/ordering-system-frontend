import type { PaymentStatus } from '@/types/order'

export type PaymentEnvironment = 'sandbox' | 'production'

const BAYARCASH_CHECKOUT_HOSTS: Record<PaymentEnvironment, string> = {
  sandbox: 'console.bayarcash-sandbox.com',
  production: 'console.bayar.cash',
}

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

export function resolvePaymentEnvironment(value: string | undefined): PaymentEnvironment {
  return value === 'production' ? 'production' : 'sandbox'
}

export function isTrustedBayarcashCheckoutUrl(
  value: string | null,
  environment: PaymentEnvironment,
): value is string {
  if (!value) return false

  try {
    const url = new URL(value)
    return (
      url.protocol === 'https:' &&
      url.hostname.toLowerCase() === BAYARCASH_CHECKOUT_HOSTS[environment] &&
      (url.port === '' || url.port === '443') &&
      url.username === '' &&
      url.password === ''
    )
  } catch {
    return false
  }
}
