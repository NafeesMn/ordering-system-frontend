import { ref } from 'vue'
import { defineStore } from 'pinia'

import {
  createAdminCategory,
  fetchAdminCategories,
  updateAdminCategory,
  updateAdminCategoryStatus,
} from '@/api/admin.api'
import { toApiError } from '@/api/apiClient'
import type { AdminCategory, CatalogStatus } from '@/types/admin'

export const useAdminCategoryStore = defineStore('admin-categories', () => {
  const items = ref<AdminCategory[]>([])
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
      const response = await fetchAdminCategories(targetPage, 20, search.value.trim(), status.value || undefined)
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

  async function save(categoryId: string | null, name: string, description: string): Promise<boolean> {
    saving.value = true
    errorMessage.value = ''
    notice.value = ''
    try {
      const payload = { name: name.trim(), description: description.trim() || null }
      const result = categoryId
        ? await updateAdminCategory(categoryId, payload)
        : await createAdminCategory(payload)
      notice.value = `${result.name} ${categoryId ? 'updated' : 'created'}.`
      await load(page.value)
      return true
    } catch (error) {
      errorMessage.value = toApiError(error).message
      return false
    } finally {
      saving.value = false
    }
  }

  async function toggle(item: AdminCategory): Promise<void> {
    errorMessage.value = ''
    notice.value = ''
    try {
      const updated = await updateAdminCategoryStatus(item.categoryId, item.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE')
      items.value = items.value.map((entry) => entry.categoryId === updated.categoryId ? updated : entry)
      notice.value = `${updated.name} is now ${updated.status.toLowerCase()}.`
    } catch (error) {
      errorMessage.value = toApiError(error).message
    }
  }

  return { items, page, totalPages, totalElements, search, status, loading, saving, errorMessage, notice, load, save, toggle }
})
