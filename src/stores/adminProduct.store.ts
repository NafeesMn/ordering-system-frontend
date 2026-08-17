import { ref } from 'vue'
import { defineStore } from 'pinia'

import {
  createAdminProduct,
  fetchAdminProducts,
  updateAdminProduct,
  updateAdminProductStatus,
} from '@/api/admin.api'
import { toApiError } from '@/api/apiClient'
import type { AdminProduct, CatalogStatus, ProductMutation } from '@/types/admin'

export const useAdminProductStore = defineStore('admin-products', () => {
  const items = ref<AdminProduct[]>([])
  const page = ref(0)
  const totalPages = ref(0)
  const totalElements = ref(0)
  const search = ref('')
  const status = ref<CatalogStatus | ''>('')
  const loading = ref(false)
  const saving = ref(false)
  const errorMessage = ref('')
  const notice = ref('')

  async function load(targetPage = 0): Promise<boolean> {
    loading.value = true
    errorMessage.value = ''
    try {
      const response = await fetchAdminProducts(targetPage, 20, search.value.trim(), status.value || undefined)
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

  async function save(productId: string | null, payload: ProductMutation, initialQuantity: number): Promise<boolean> {
    saving.value = true
    errorMessage.value = ''
    notice.value = ''
    try {
      const result = productId
        ? await updateAdminProduct(productId, payload)
        : await createAdminProduct({ ...payload, initialQuantity })
      notice.value = `${result.name} ${productId ? 'updated' : 'created'}.`
      await load(page.value)
      return true
    } catch (error) {
      errorMessage.value = toApiError(error).message
      return false
    } finally {
      saving.value = false
    }
  }

  async function toggle(item: AdminProduct): Promise<void> {
    errorMessage.value = ''
    notice.value = ''
    try {
      const updated = await updateAdminProductStatus(item.productId, item.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE')
      items.value = items.value.map((entry) => entry.productId === updated.productId ? updated : entry)
      notice.value = `${updated.name} is now ${updated.status.toLowerCase()}.`
    } catch (error) {
      errorMessage.value = toApiError(error).message
    }
  }

  return { items, page, totalPages, totalElements, search, status, loading, saving, errorMessage, notice, load, save, toggle }
})
