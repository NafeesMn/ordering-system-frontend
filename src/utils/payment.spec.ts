import { describe, expect, it } from 'vitest'

import {
  isBayarcashProvider,
  isTerminalPaymentStatus,
  isTrustedBayarcashCheckoutUrl,
  resolvePaymentEnvironment,
} from './payment'
import type { PaymentEnvironment } from './payment'

describe('payment security helpers', () => {
  it.each<[string, PaymentEnvironment]>([
    ['https://console.bayarcash-sandbox.com/payment-intent/pi_sandbox', 'sandbox'],
    ['https://console.bayar.cash/payment-intent/pi_production', 'production'],
    ['https://console.bayar.cash:443/payment-intent/pi_production', 'production'],
  ])('accepts the documented Bayarcash checkout host %s for %s', (url, environment) => {
    expect(isTrustedBayarcashCheckoutUrl(url, environment)).toBe(true)
  })

  it.each<[string, PaymentEnvironment]>([
    ['http://console.bayarcash-sandbox.com/payment-intent/pi_insecure', 'sandbox'],
    ['https://console.bayar.cash.attacker.example/payment-intent/pi_lookalike', 'production'],
    ['https://console.bayar.cash:8443/payment-intent/pi_wrong_port', 'production'],
    ['https://user:password@console.bayar.cash/payment-intent/pi_credentials', 'production'],
    ['javascript:alert(1)', 'sandbox'],
  ])('rejects an unsafe checkout address %s for %s', (url, environment) => {
    expect(isTrustedBayarcashCheckoutUrl(url, environment)).toBe(false)
  })

  it('rejects a legitimate checkout URL from the wrong Bayarcash environment', () => {
    expect(isTrustedBayarcashCheckoutUrl(
      'https://console.bayar.cash/payment-intent/pi_live',
      'sandbox',
    )).toBe(false)
    expect(isTrustedBayarcashCheckoutUrl(
      'https://console.bayarcash-sandbox.com/payment-intent/pi_test',
      'production',
    )).toBe(false)
  })

  it('normalizes the provider name and identifies terminal backend states', () => {
    expect(isBayarcashProvider(' BAYARCASH ')).toBe(true)
    expect(isBayarcashProvider('sandbox')).toBe(false)
    expect(isTerminalPaymentStatus('PROCESSING')).toBe(false)
    expect(isTerminalPaymentStatus('SUCCESS')).toBe(true)
    expect(isTerminalPaymentStatus('FAILED')).toBe(true)
    expect(isTerminalPaymentStatus('CANCELLED')).toBe(true)
    expect(isTerminalPaymentStatus('REFUNDED')).toBe(true)
    expect(resolvePaymentEnvironment(undefined)).toBe('sandbox')
    expect(resolvePaymentEnvironment('production')).toBe('production')
  })
})
