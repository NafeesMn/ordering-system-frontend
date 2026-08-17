<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useAdminOrderStore } from '@/stores/adminOrder.store'
import { formatDate, formatMoney, humanizeStatus } from '@/utils/format'

const route = useRoute()
const store = useAdminOrderStore()
const orderNumber = computed(() => String(route.params.orderNumber))
onMounted(() => store.loadOne(orderNumber.value))
</script>

<template>
  <main class="content-page content-page--narrow">
    <header class="page-heading"><div><p class="eyebrow">Order operations</p><h1>{{ orderNumber }}</h1></div><RouterLink to="/admin/orders">All orders</RouterLink></header>
    <p v-if="store.notice" class="notice" role="status">{{ store.notice }}</p><p v-if="store.errorMessage" class="form-error" role="alert">{{ store.errorMessage }}</p><p v-if="store.loading" class="state">Loading order…</p>
    <template v-else-if="store.current">
      <section class="confirmation-card"><div class="order-detail-heading"><div><h2>{{ store.current.customerName }}</h2><p>{{ store.current.customerEmail }} · {{ formatDate(store.current.createdAt) }}</p></div><div><span class="status-pill">{{ humanizeStatus(store.current.orderStatus) }}</span><strong>{{ formatMoney(store.current.totalAmount, store.current.currency) }}</strong></div></div><button v-if="store.current.nextStatus" class="primary-button" :disabled="store.saving" @click="store.advance">{{ store.saving ? 'Updating…' : `Advance to ${humanizeStatus(store.current.nextStatus)}` }}</button><p v-else class="muted-copy">No fulfillment transition is available for this order.</p></section>
      <section class="timeline-card"><h2>Items</h2><div v-for="item in store.current.items" :key="item.productId" class="dashboard-row"><span><strong>{{ item.productName }}</strong><small>{{ item.quantity }} × {{ formatMoney(item.unitPrice, store.current.currency) }}</small></span><strong>{{ formatMoney(item.subtotal, store.current.currency) }}</strong></div><div class="summary-row summary-row--total"><span>Total</span><strong>{{ formatMoney(store.current.totalAmount, store.current.currency) }}</strong></div></section>
      <section class="timeline-card"><h2>Status history</h2><ol class="timeline"><li v-for="entry in store.current.history" :key="`${entry.createdAt}-${entry.newStatus}`"><strong>{{ humanizeStatus(entry.newStatus) }}</strong><span>{{ formatDate(entry.createdAt) }} · {{ entry.changedBy }}</span></li></ol></section>
    </template>
  </main>
</template>
