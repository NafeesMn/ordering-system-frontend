import { ref } from 'vue'
import { defineStore } from 'pinia'

import {
  fetchPayment,
  initiatePayment,
  processBayarcashReturn,
  type PaymentReturnParameter,
  type PaymentReturnParameters,
} from '@/api/payment.api'
import { toApiError } from '@/api/apiClient'
import type { PaymentStatus } from '@/types/order'
import type { Payment } from '@/types/payment'
import {
  isBayarcashProvider,
  isTerminalPaymentStatus,
  isTrustedBayarcashCheckoutUrl,
  resolvePaymentEnvironment,
} from '@/utils/payment'

interface LoadPaymentOptions {
  background?: boolean
  providerReturn?: PaymentReturnParameters
}

const BAYARCASH_RETURN_STATUSES: Readonly<Record<string, PaymentStatus>> = {
  '0': 'PENDING',
  '1': 'PROCESSING',
  '2': 'FAILED',
  '3': 'SUCCESS',
  '4': 'CANCELLED',
}

export function mapBayarcashReturnStatus(status: PaymentReturnParameter): PaymentStatus | null {
  return typeof status === 'string' ? (BAYARCASH_RETURN_STATUSES[status] ?? null) : null
}

function isSignedBayarcashReturn(parameters: PaymentReturnParameters): boolean {
  return typeof parameters.checksum === 'string' && parameters.checksum.trim().length > 0
}

function verifiedStatusMatchesReturn(
  returnedStatus: PaymentStatus,
  verifiedStatus: PaymentStatus,
): boolean {
  if (returnedStatus === 'PENDING' || returnedStatus === 'PROCESSING') {
    return verifiedStatus === 'PENDING' || verifiedStatus === 'PROCESSING'
  }
  return returnedStatus === verifiedStatus
}

const paymentEnvironment = resolvePaymentEnvironment(import.meta.env.VITE_PAYMENT_ENVIRONMENT)

export const usePaymentStore = defineStore('payments', () => {
  let loadSequence = 0
  const current = ref<Payment | null>(null)
  const loading = ref(false)
  const refreshing = ref(false)
  const mutating = ref(false)
  const errorMessage = ref('')

  async function initiate(orderNumber: string): Promise<Payment | null> {
    mutating.value = true
    errorMessage.value = ''
    try {
      const payment = await initiatePayment(orderNumber)

      if (!isBayarcashProvider(payment.provider)) {
        errorMessage.value = 'The payment service returned an unsupported payment provider.'
        return null
      }
      if (isTerminalPaymentStatus(payment.status)) {
        current.value = payment
        return payment
      }
      if (!isTrustedBayarcashCheckoutUrl(payment.paymentUrl, paymentEnvironment)) {
        errorMessage.value = 'Bayarcash did not return a trusted checkout address. Please try again.'
        return null
      }

      current.value = payment
      return payment
    } catch (error) {
      errorMessage.value = toApiError(error).message
      return null
    } finally {
      mutating.value = false
    }
  }

  async function load(paymentId: string, options: LoadPaymentOptions = {}): Promise<boolean> {
    const sequence = ++loadSequence
    const background = options.background === true
    if (current.value?.paymentId !== paymentId) {
      current.value = null
    }
    if (background) {
      refreshing.value = true
    } else {
      loading.value = true
    }
    errorMessage.value = ''
    let providerReturnError = ''
    try {
      const providerReturn = options.providerReturn
      const returnStatus = mapBayarcashReturnStatus(providerReturn?.status)
      if (providerReturn && returnStatus && isSignedBayarcashReturn(providerReturn)) {
        try {
          const processed = await processBayarcashReturn(providerReturn)
          if (
            processed.paymentId !== paymentId ||
            !verifiedStatusMatchesReturn(returnStatus, processed.paymentStatus)
          ) {
            throw new Error('The verified payment result did not match the provider return.')
          }
        } catch (error) {
          providerReturnError = toApiError(error).message
        }
      }

      const payment = await fetchPayment(paymentId)
      if (sequence !== loadSequence) return false
      current.value = payment
      errorMessage.value = providerReturnError
      return true
    } catch (error) {
      if (sequence !== loadSequence) return false
      errorMessage.value = toApiError(error).message
      return false
    } finally {
      if (sequence === loadSequence) {
        if (background) {
          refreshing.value = false
        } else {
          loading.value = false
        }
      }
    }
  }

  function clear(): void {
    loadSequence += 1
    current.value = null
    errorMessage.value = ''
    loading.value = false
    refreshing.value = false
    mutating.value = false
  }

  return { current, loading, refreshing, mutating, errorMessage, initiate, load, clear }
})
