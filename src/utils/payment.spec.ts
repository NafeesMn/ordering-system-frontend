import { describe, expect, it } from 'vitest'

import {
  isBayarcashProvider,
  isTerminalPaymentStatus,
  isTrustedBayarcashCheckoutUrl,
} from './payment'

describe('payment security helpers', () => {
  it.each([
    'https://console.bayarcash-sandbox.com/payment-intent/pi_test',
    'https://console.bayar.cash/payment-intent/pi_live',
    'https://console.bayar.cash:443/payment-intent/pi_live',
  ])('accepts the documented Bayarcash checkout host %s', (url) => {
    expect(isTrustedBayarcashCheckoutUrl(url)).toBe(true)
  })

  it.each([
    'http://console.bayarcash-sandbox.com/payment-intent/pi_insecure',
    'https://console.bayar.cash.attacker.example/payment-intent/pi_lookalike',
    'https://console.bayar.cash:8443/payment-intent/pi_wrong_port',
    'https://user:password@console.bayar.cash/payment-intent/pi_credentials',
    'javascript:alert(1)',
  ])('rejects an unsafe checkout address %s', (url) => {
    expect(isTrustedBayarcashCheckoutUrl(url)).toBe(false)
  })

  it('normalizes the provider name and identifies terminal backend states', () => {
    expect(isBayarcashProvider(' BAYARCASH ')).toBe(true)
    expect(isBayarcashProvider('other')).toBe(false)
    expect(isTerminalPaymentStatus('PROCESSING')).toBe(false)
    expect(isTerminalPaymentStatus('SUCCESS')).toBe(true)
    expect(isTerminalPaymentStatus('FAILED')).toBe(true)
    expect(isTerminalPaymentStatus('CANCELLED')).toBe(true)
    expect(isTerminalPaymentStatus('REFUNDED')).toBe(true)
  })
})
