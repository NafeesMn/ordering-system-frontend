<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import ProductCard from '@/components/product/ProductCard.vue'
import { useAuthStore } from '@/stores/auth.store'
import { useCartStore } from '@/stores/cart.store'
import { useProductStore } from '@/stores/product.store'

const store = useProductStore()
const authStore = useAuthStore()
const cartStore = useCartStore()
const route = useRoute()
const router = useRouter()
const addingProductId = ref('')

function submitSearch(): void {
  void store.loadCatalog()
}

function chooseCategory(categoryId?: string): void {
  store.selectCategory(categoryId)
  void store.loadCatalog()
}

async function addToCart(productId: string): Promise<void> {
  if (!authStore.authenticated) {
    await router.push({ name: 'login', query: { redirect: route.fullPath } })
    return
  }
  addingProductId.value = productId
  await cartStore.addItem(productId)
  addingProductId.value = ''
}

onMounted(async () => {
  await Promise.all([store.loadCategories(), store.loadCatalog()])
})
</script>

<template>
  <main>
    <section class="hero" aria-labelledby="catalog-heading">
      <p class="eyebrow">Made today · Ready when you are</p>
      <h1 id="catalog-heading">A small menu,<br />made remarkably well.</h1>
      <p class="hero__copy">
        Pick a favourite, check live availability, and build your order in a few calm steps.
      </p>

      <form class="search" role="search" @submit.prevent="submitSearch">
        <label class="sr-only" for="product-search">Search the menu</label>
        <input
          id="product-search"
          v-model="store.search"
          type="search"
          placeholder="Search coffee, pastry…"
        />
        <button type="submit">Search</button>
      </form>
    </section>

    <section class="catalog" aria-label="Product catalogue">
      <p v-if="cartStore.notice" class="notice" role="status">{{ cartStore.notice }}</p>
      <p v-if="cartStore.errorMessage" class="form-error" role="alert">{{ cartStore.errorMessage }}</p>
      <div class="catalog__bar">
        <div class="filters" aria-label="Filter by category">
          <button
            :class="{ active: !store.selectedCategoryId }"
            type="button"
            @click="chooseCategory()"
          >
            Everything
          </button>
          <button
            v-for="category in store.categories"
            :key="category.publicId"
            :class="{ active: store.selectedCategoryId === category.publicId }"
            type="button"
            @click="chooseCategory(category.publicId)"
          >
            {{ category.name }}
          </button>
        </div>
        <p>{{ store.totalElements }} {{ store.totalElements === 1 ? 'item' : 'items' }}</p>
      </div>

      <div v-if="store.loading" class="state" role="status">Loading today’s menu…</div>

      <div v-else-if="store.errorMessage" class="state state--error" role="alert">
        <p>{{ store.errorMessage }}</p>
        <button type="button" @click="store.loadCatalog">Try again</button>
      </div>

      <div v-else-if="!store.hasProducts" class="state">
        No products match those filters yet.
      </div>

      <div v-else class="product-grid">
        <ProductCard
          v-for="product in store.products"
          :key="product.publicId"
          :product="product"
          :adding="addingProductId === product.publicId"
          @add="addToCart"
        />
      </div>
    </section>
  </main>
</template>
