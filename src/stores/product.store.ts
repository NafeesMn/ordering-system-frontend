import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

import { fetchCategories } from '@/api/category.api'
import { toApiError } from '@/api/apiClient'
import { fetchProducts } from '@/api/product.api'
import type { Category, Product } from '@/types/product'

export const useProductStore = defineStore('products', () => {
  const products = ref<Product[]>([])
  const categories = ref<Category[]>([])
  const loading = ref(false)
  const errorMessage = ref('')
  const search = ref('')
  const selectedCategoryId = ref<string | undefined>()
  const totalElements = ref(0)

  const hasProducts = computed(() => products.value.length > 0)

  async function loadCatalog(): Promise<void> {
    loading.value = true
    errorMessage.value = ''

    try {
      const result = await fetchProducts({
        page: 0,
        size: 24,
        search: search.value.trim() || undefined,
        categoryId: selectedCategoryId.value,
      })
      products.value = result.content
      totalElements.value = result.totalElements
    } catch (error) {
      products.value = []
      totalElements.value = 0
      errorMessage.value = toApiError(error).message
    } finally {
      loading.value = false
    }
  }

  async function loadCategories(): Promise<void> {
    try {
      categories.value = await fetchCategories()
    } catch {
      categories.value = []
    }
  }

  function selectCategory(categoryId?: string): void {
    selectedCategoryId.value = categoryId
  }

  return {
    products,
    categories,
    loading,
    errorMessage,
    search,
    selectedCategoryId,
    totalElements,
    hasProducts,
    loadCatalog,
    loadCategories,
    selectCategory,
  }
})
