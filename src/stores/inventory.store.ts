import { ref } from 'vue'
import { defineStore } from 'pinia'

import { fetchAdminInventory, replaceInventoryQuantity } from '@/api/admin.api'
import { toApiError } from '@/api/apiClient'
import type { InventoryItem } from '@/types/inventory'

export const useInventoryStore = defineStore('inventory', () => {
  const items = ref<InventoryItem[]>([])
  const page = ref(0)
  const totalPages = ref(0)
  const totalElements = ref(0)
  const search = ref('')
  const loading = ref(false)
  const savingProductId = ref('')
  const errorMessage = ref('')
  const notice = ref('')

  async function load(targetPage = 0): Promise<boolean> {
    loading.value = true
    errorMessage.value = ''
    notice.value = ''
    try {
      const response = await fetchAdminInventory(targetPage, 20, search.value.trim())
      items.value = response.content
      page.value = response.page
      totalPages.value = response.totalPages
      totalElements.value = response.totalElements
      return true
    } catch (error) {
      items.value = []
      errorMessage.value = toApiError(error).message
      return false
    } finally {
      loading.value = false
    }
  }

  async function replaceQuantity(productId: string, quantity: number): Promise<boolean> {
    const current = items.value.find((item) => item.productId === productId)
    if (!current) return false

    savingProductId.value = productId
    errorMessage.value = ''
    notice.value = ''
    try {
      const updated = await replaceInventoryQuantity(productId, quantity, current.version)
      items.value = items.value.map((item) => item.productId === productId ? updated : item)
      notice.value = `${updated.productName} stock updated.`
      return true
    } catch (error) {
      const apiError = toApiError(error)
      if (apiError.code === 'INVENTORY_CONFLICT') {
        await load(page.value)
        errorMessage.value = 'Stock changed elsewhere. The latest quantity is shown; review it before saving again.'
      } else {
        errorMessage.value = apiError.message
      }
      return false
    } finally {
      savingProductId.value = ''
    }
  }

  return {
    items,
    page,
    totalPages,
    totalElements,
    search,
    loading,
    savingProductId,
    errorMessage,
    notice,
    load,
    replaceQuantity,
  }
})
