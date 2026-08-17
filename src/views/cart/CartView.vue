<script setup lang="ts">
import { computed, onMounted, reactive, watch } from 'vue'

import { useCartStore } from '@/stores/cart.store'
import type { CartItem } from '@/types/cart'
import { formatMoney } from '@/utils/format'

const store = useCartStore()
const canCheckout = computed(() => !store.empty && store.items.every((item) => item.available))
const quantities = reactive<Record<string, number>>({})

function updateQuantity(item: CartItem): void {
  const quantity = quantities[item.itemId] ?? item.quantity
  if (Number.isInteger(quantity) && quantity >= 1 && quantity <= 99 && quantity !== item.quantity) {
    void store.updateItem(item.itemId, quantity)
  }
}

watch(
  () => store.items,
  (items) => {
    items.forEach((item) => {
      quantities[item.itemId] = item.quantity
    })
  },
  { immediate: true },
)

onMounted(() => store.loadCart())
</script>

<template>
  <main class="content-page">
    <header class="page-heading">
      <div>
        <p class="eyebrow">Your selection</p>
        <h1>Cart</h1>
      </div>
      <RouterLink to="/products">Continue browsing</RouterLink>
    </header>

    <p v-if="store.loading" class="state" role="status">Loading your cart…</p>
    <div v-else-if="store.errorMessage && !store.cart" class="state state--error" role="alert">
      <p>{{ store.errorMessage }}</p>
      <button type="button" @click="store.loadCart">Try again</button>
    </div>
    <section v-else-if="store.empty" class="empty-panel">
      <h2>Your cart is ready for something good.</h2>
      <p>Browse the menu and add an item to begin.</p>
      <RouterLink class="button-link" to="/products">Browse menu</RouterLink>
    </section>
    <div v-else class="checkout-layout">
      <section class="line-items" aria-label="Cart items">
        <article v-for="item in store.items" :key="item.itemId" class="line-item">
          <img v-if="item.imageUrl" :src="item.imageUrl" :alt="item.productName" />
          <div v-else class="line-item__placeholder">OS</div>
          <div class="line-item__body">
            <h2>{{ item.productName }}</h2>
            <p>{{ formatMoney(item.unitPrice, store.cart!.currency) }} each</p>
            <p v-if="!item.available" class="form-error">This item is no longer available.</p>
            <button class="text-button" type="button" :disabled="store.mutating" @click="store.removeItem(item.itemId)">
              Remove
            </button>
          </div>
          <label class="quantity-field">
            <span>Quantity</span>
            <input
              v-model.number="quantities[item.itemId]"
              type="number"
              min="1"
              max="99"
              :disabled="store.mutating"
            />
            <button
              class="text-button"
              type="button"
              :disabled="store.mutating || quantities[item.itemId] === item.quantity"
              @click="updateQuantity(item)"
            >
              Update quantity
            </button>
          </label>
          <strong>{{ formatMoney(item.subtotal, store.cart!.currency) }}</strong>
        </article>
      </section>
      <aside class="summary-card">
        <h2>Summary</h2>
        <div class="summary-row"><span>Items</span><span>{{ store.itemCount }}</span></div>
        <div class="summary-row summary-row--total">
          <span>Subtotal</span><strong>{{ formatMoney(store.cart!.subtotal, store.cart!.currency) }}</strong>
        </div>
        <p class="fine-print">Tax, delivery fee, and the final total are calculated by the server at checkout.</p>
        <RouterLink v-if="canCheckout" class="button-link button-link--full" to="/checkout">Continue to checkout</RouterLink>
        <button v-else class="primary-button" type="button" disabled>Checkout unavailable</button>
        <p v-if="store.errorMessage" class="form-error" role="alert">{{ store.errorMessage }}</p>
      </aside>
    </div>
  </main>
</template>
