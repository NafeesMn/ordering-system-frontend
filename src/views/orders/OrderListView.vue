<script setup lang="ts">
import { onMounted } from 'vue'

import { useOrderStore } from '@/stores/order.store'
import { formatDate, formatMoney, humanizeStatus } from '@/utils/format'

const store = useOrderStore()
onMounted(() => store.loadOrders())
</script>

<template>
  <main class="content-page">
    <header class="page-heading">
      <div>
        <p class="eyebrow">Your history</p>
        <h1>Orders</h1>
      </div>
      <RouterLink to="/products">Start another order</RouterLink>
    </header>
    <p v-if="store.loading" class="state" role="status">Loading orders…</p>
    <div v-else-if="store.errorMessage" class="state state--error" role="alert">
      <p>{{ store.errorMessage }}</p>
      <button type="button" @click="store.loadOrders">Try again</button>
    </div>
    <section v-else-if="store.orders.length === 0" class="empty-panel">
      <h2>No orders yet.</h2>
      <p>Your completed checkouts will appear here.</p>
      <RouterLink class="button-link" to="/products">Browse menu</RouterLink>
    </section>
    <section v-else class="order-list" aria-label="Order history">
      <RouterLink
        v-for="order in store.orders"
        :key="order.orderNumber"
        class="order-card"
        :to="{ name: 'order-detail', params: { orderNumber: order.orderNumber } }"
      >
        <div>
          <strong>{{ order.orderNumber }}</strong>
          <span>{{ formatDate(order.createdAt) }}</span>
        </div>
        <div>
          <span class="status-pill">{{ humanizeStatus(order.orderStatus) }}</span>
          <strong>{{ formatMoney(order.totalAmount, order.currency) }}</strong>
        </div>
      </RouterLink>
    </section>
  </main>
</template>
