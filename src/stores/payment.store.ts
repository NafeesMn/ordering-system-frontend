import { ref } from 'vue'
import { defineStore } from 'pinia'

import { fetchPayment, initiatePayment } from '@/api/payment.api'
import { toApiError } from '@/api/apiClient'
import type { Payment } from '@/types/payment'
import {
  isBayarcashProvider,
  isTerminalPaymentStatus,
  isTrustedBayarcashCheckoutUrl,
  resolvePaymentEnvironment,
} from '@/utils/payment'

interface LoadPaymentOptions {
  background?: boolean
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
    try {
      const payment = await fetchPayment(paymentId)
      if (sequence !== loadSequence) return false
      current.value = payment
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
