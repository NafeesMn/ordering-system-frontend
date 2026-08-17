import { ref } from 'vue'
import { defineStore } from 'pinia'

import { cancelOrder, createOrder, fetchOrder, fetchOrders } from '@/api/order.api'
import { toApiError } from '@/api/apiClient'
import type { OrderDetail, OrderSummary } from '@/types/order'

export const useOrderStore = defineStore('orders', () => {
  const orders = ref<OrderSummary[]>([])
  const current = ref<OrderDetail | null>(null)
  const loading = ref(false)
  const mutating = ref(false)
  const errorMessage = ref('')

  async function loadOrders(): Promise<boolean> {
    return run(async () => {
      orders.value = (await fetchOrders()).content
    })
  }

  async function loadOrder(orderNumber: string): Promise<boolean> {
    return run(async () => {
      current.value = await fetchOrder(orderNumber)
    })
  }

  async function checkout(): Promise<OrderDetail | null> {
    mutating.value = true
    errorMessage.value = ''
    try {
      current.value = await createOrder()
      return current.value
    } catch (error) {
      errorMessage.value = toApiError(error).message
      return null
    } finally {
      mutating.value = false
    }
  }

  async function cancel(orderNumber: string): Promise<boolean> {
    mutating.value = true
    errorMessage.value = ''
    try {
      current.value = await cancelOrder(orderNumber)
      orders.value = orders.value.map((order) =>
        order.orderNumber === orderNumber && current.value ? current.value : order,
      )
      return true
    } catch (error) {
      errorMessage.value = toApiError(error).message
      return false
    } finally {
      mutating.value = false
    }
  }

  async function run(action: () => Promise<void>): Promise<boolean> {
    loading.value = true
    errorMessage.value = ''
    try {
      await action()
      return true
    } catch (error) {
      errorMessage.value = toApiError(error).message
      return false
    } finally {
      loading.value = false
    }
  }

  function clear(): void {
    orders.value = []
    current.value = null
    errorMessage.value = ''
  }

  return {
    orders,
    current,
    loading,
    mutating,
    errorMessage,
    loadOrders,
    loadOrder,
    checkout,
    cancel,
    clear,
  }
})
