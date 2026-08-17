import { ref } from 'vue'
import { defineStore } from 'pinia'

import { fetchAdminOrder, fetchAdminOrders, updateAdminOrderStatus } from '@/api/admin.api'
import { toApiError } from '@/api/apiClient'
import type { AdminOrderDetail, AdminOrderSummary } from '@/types/admin'
import type { OrderStatus } from '@/types/order'

export const useAdminOrderStore = defineStore('admin-orders', () => {
  const items = ref<AdminOrderSummary[]>([])
  const current = ref<AdminOrderDetail | null>(null)
  const page = ref(0)
  const totalPages = ref(0)
  const totalElements = ref(0)
  const search = ref('')
  const status = ref<OrderStatus | ''>('')
  const loading = ref(false)
  const saving = ref(false)
  const errorMessage = ref('')
  const notice = ref('')

  async function load(targetPage = 0): Promise<boolean> {
    loading.value = true
    errorMessage.value = ''
    try {
      const response = await fetchAdminOrders(targetPage, 20, search.value.trim(), status.value || undefined)
      items.value = response.content
      page.value = response.page
      totalPages.value = response.totalPages
      totalElements.value = response.totalElements
      return true
    } catch (error) {
      errorMessage.value = toApiError(error).message
      return false
    } finally {
      loading.value = false
    }
  }

  async function loadOne(orderNumber: string): Promise<boolean> {
    loading.value = true
    errorMessage.value = ''
    try {
      current.value = await fetchAdminOrder(orderNumber)
      return true
    } catch (error) {
      current.value = null
      errorMessage.value = toApiError(error).message
      return false
    } finally {
      loading.value = false
    }
  }

  async function advance(): Promise<boolean> {
    if (!current.value?.nextStatus) return false
    saving.value = true
    errorMessage.value = ''
    notice.value = ''
    try {
      current.value = await updateAdminOrderStatus(current.value.orderNumber, current.value.nextStatus)
      notice.value = `Order advanced to ${current.value.orderStatus.replaceAll('_', ' ')}.`
      return true
    } catch (error) {
      errorMessage.value = toApiError(error).message
      return false
    } finally {
      saving.value = false
    }
  }

  return { items, current, page, totalPages, totalElements, search, status, loading, saving, errorMessage, notice, load, loadOne, advance }
})
