import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

import { addCartItem, fetchCart, removeCartItem, updateCartItem } from '@/api/cart.api'
import { toApiError } from '@/api/apiClient'
import type { Cart } from '@/types/cart'

export const useCartStore = defineStore('cart', () => {
  const cart = ref<Cart | null>(null)
  const loading = ref(false)
  const mutating = ref(false)
  const errorMessage = ref('')
  const notice = ref('')

  const items = computed(() => cart.value?.items ?? [])
  const itemCount = computed(() => cart.value?.itemCount ?? 0)
  const empty = computed(() => itemCount.value === 0)

  async function loadCart(): Promise<boolean> {
    loading.value = true
    errorMessage.value = ''
    try {
      cart.value = await fetchCart()
      return true
    } catch (error) {
      errorMessage.value = toApiError(error).message
      return false
    } finally {
      loading.value = false
    }
  }

  async function addItem(productId: string, quantity = 1): Promise<boolean> {
    return mutate(() => addCartItem(productId, quantity), 'Added to your cart.')
  }

  async function updateItem(itemId: string, quantity: number): Promise<boolean> {
    return mutate(() => updateCartItem(itemId, quantity))
  }

  async function removeItem(itemId: string): Promise<boolean> {
    return mutate(() => removeCartItem(itemId), 'Item removed.')
  }

  async function mutate(action: () => Promise<Cart>, successNotice = ''): Promise<boolean> {
    mutating.value = true
    errorMessage.value = ''
    notice.value = ''
    try {
      cart.value = await action()
      notice.value = successNotice
      return true
    } catch (error) {
      errorMessage.value = toApiError(error).message
      return false
    } finally {
      mutating.value = false
    }
  }

  function clear(): void {
    cart.value = null
    errorMessage.value = ''
    notice.value = ''
  }

  return {
    cart,
    items,
    itemCount,
    empty,
    loading,
    mutating,
    errorMessage,
    notice,
    loadCart,
    addItem,
    updateItem,
    removeItem,
    clear,
  }
})
