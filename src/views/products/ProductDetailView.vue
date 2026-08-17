<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { fetchProduct } from '@/api/product.api'
import { toApiError } from '@/api/apiClient'
import { useAuthStore } from '@/stores/auth.store'
import { useCartStore } from '@/stores/cart.store'
import type { Product } from '@/types/product'
import { formatMoney } from '@/utils/format'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const cartStore = useCartStore()
const product = ref<Product | null>(null)
const loading = ref(true)
const errorMessage = ref('')

async function load(): Promise<void> {
  loading.value = true
  errorMessage.value = ''
  try {
    product.value = await fetchProduct(String(route.params.id))
  } catch (error) {
    errorMessage.value = toApiError(error).message
  } finally {
    loading.value = false
  }
}

async function add(): Promise<void> {
  if (!product.value) return
  if (!authStore.authenticated) {
    await router.push({ name: 'login', query: { redirect: route.fullPath } })
    return
  }
  await cartStore.addItem(product.value.publicId)
}

onMounted(load)
</script>

<template>
  <main class="content-page">
    <p v-if="loading" class="state" role="status">Loading product…</p>
    <div v-else-if="errorMessage" class="state state--error" role="alert">
      <p>{{ errorMessage }}</p>
      <button type="button" @click="load">Try again</button>
    </div>
    <article v-else-if="product" class="product-detail">
      <div class="product-detail__image-wrap">
        <img v-if="product.imageUrl" :src="product.imageUrl" :alt="product.name" />
        <div v-else class="product-card__placeholder">OS</div>
      </div>
      <div>
        <p class="eyebrow">{{ product.categoryName }}</p>
        <h1>{{ product.name }}</h1>
        <p class="lede">{{ product.description }}</p>
        <p class="price">{{ formatMoney(product.price, product.currency) }}</p>
        <p :class="['stock', { 'stock--out': !product.inStock }]">
          {{ product.inStock ? `${product.availableQuantity} available` : 'Out of stock' }}
        </p>
        <button class="primary-button" type="button" :disabled="!product.inStock || cartStore.mutating" @click="add">
          {{ cartStore.mutating ? 'Adding…' : 'Add to cart' }}
        </button>
        <p v-if="cartStore.notice" class="notice" role="status">{{ cartStore.notice }}</p>
        <p v-if="cartStore.errorMessage" class="form-error" role="alert">{{ cartStore.errorMessage }}</p>
      </div>
    </article>
  </main>
</template>
