import { ref } from 'vue'
import { defineStore } from 'pinia'

import { fetchAdminDashboard } from '@/api/admin.api'
import { toApiError } from '@/api/apiClient'
import type { AdminDashboard } from '@/types/admin'

export const useAdminDashboardStore = defineStore('admin-dashboard', () => {
  const dashboard = ref<AdminDashboard | null>(null)
  const loading = ref(false)
  const errorMessage = ref('')

  async function load(): Promise<boolean> {
    loading.value = true
    errorMessage.value = ''
    try {
      dashboard.value = await fetchAdminDashboard()
      return true
    } catch (error) {
      dashboard.value = null
      errorMessage.value = toApiError(error).message
      return false
    } finally {
      loading.value = false
    }
  }

  return { dashboard, loading, errorMessage, load }
})
