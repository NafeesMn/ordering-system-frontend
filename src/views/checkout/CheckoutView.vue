<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'

import { useCartStore } from '@/stores/cart.store'
import { useOrderStore } from '@/stores/order.store'
import { formatMoney } from '@/utils/format'

const cartStore = useCartStore()
const orderStore = useOrderStore()
const router = useRouter()

async function confirmOrder(): Promise<void> {
  const order = await orderStore.checkout()
  if (order) {
    await cartStore.loadCart()
    await router.push({ name: 'order-detail', params: { orderNumber: order.orderNumber } })
  }
}

onMounted(() => cartStore.loadCart())
</script>

<template>
  <main class="content-page content-page--narrow">
    <header class="page-heading">
      <div>
        <p class="eyebrow">Review and confirm</p>
        <h1>Checkout</h1>
      </div>
      <RouterLink to="/cart">Edit cart</RouterLink>
    </header>
    <p v-if="cartStore.loading" class="state" role="status">Preparing checkout…</p>
    <section v-else-if="cartStore.empty" class="empty-panel">
      <h2>Your cart is empty.</h2>
      <RouterLink class="button-link" to="/products">Browse menu</RouterLink>
    </section>
    <section v-else class="confirmation-card">
      <h2>Order review</h2>
      <div v-for="item in cartStore.items" :key="item.itemId" class="summary-row">
        <span>{{ item.quantity }} × {{ item.productName }}</span>
        <strong>{{ formatMoney(item.subtotal, cartStore.cart!.currency) }}</strong>
      </div>
      <div class="summary-row summary-row--total">
        <span>Cart subtotal</span>
        <strong>{{ formatMoney(cartStore.cart!.subtotal, cartStore.cart!.currency) }}</strong>
      </div>
      <p class="fine-print">
        The server will recalculate product prices, apply 6% tax and a MYR 5.00 delivery fee, then create an order awaiting payment.
      </p>
      <button class="primary-button primary-button--full" type="button" :disabled="orderStore.mutating" @click="confirmOrder">
        {{ orderStore.mutating ? 'Creating order…' : 'Place order' }}
      </button>
      <p v-if="orderStore.errorMessage" class="form-error" role="alert">{{ orderStore.errorMessage }}</p>
    </section>
  </main>
</template>
