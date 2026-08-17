import { ref } from 'vue'
import { defineStore } from 'pinia'

import { fetchPayment, initiatePayment, simulateSandboxPayment } from '@/api/payment.api'
import { toApiError } from '@/api/apiClient'
import type { Payment, SandboxPaymentOutcome } from '@/types/payment'

export const usePaymentStore = defineStore('payments', () => {
  const current = ref<Payment | null>(null)
  const loading = ref(false)
  const mutating = ref(false)
  const errorMessage = ref('')

  async function initiate(orderNumber: string): Promise<Payment | null> {
    mutating.value = true
    errorMessage.value = ''
    try {
      current.value = await initiatePayment(orderNumber)
      return current.value
    } catch (error) {
      errorMessage.value = toApiError(error).message
      return null
    } finally {
      mutating.value = false
    }
  }

  async function load(paymentId: string): Promise<boolean> {
    loading.value = true
    errorMessage.value = ''
    try {
      current.value = await fetchPayment(paymentId)
      return true
    } catch (error) {
      errorMessage.value = toApiError(error).message
      return false
    } finally {
      loading.value = false
    }
  }

  async function simulate(
    providerTransactionId: string,
    outcome: SandboxPaymentOutcome,
  ): Promise<boolean> {
    mutating.value = true
    errorMessage.value = ''
    try {
      current.value = await simulateSandboxPayment(providerTransactionId, outcome)
      return true
    } catch (error) {
      errorMessage.value = toApiError(error).message
      return false
    } finally {
      mutating.value = false
    }
  }

  function clear(): void {
    current.value = null
    errorMessage.value = ''
  }

  return { current, loading, mutating, errorMessage, initiate, load, simulate, clear }
})
