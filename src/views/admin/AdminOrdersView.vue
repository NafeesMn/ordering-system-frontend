<script setup lang="ts">
import { onMounted } from 'vue'
import { useAdminOrderStore } from '@/stores/adminOrder.store'
import { formatDate, formatMoney, humanizeStatus } from '@/utils/format'

const store = useAdminOrderStore()
onMounted(() => store.load())
</script>

<template>
  <main class="content-page">
    <header class="page-heading"><div><p class="eyebrow">Administration</p><h1>Orders</h1><p class="lede">Search by order number or customer and monitor every fulfillment state.</p></div><RouterLink to="/admin">Admin home</RouterLink></header>
    <form class="admin-filter-bar" @submit.prevent="store.load(0)"><input v-model="store.search" type="search" placeholder="Order number, customer, or email" aria-label="Search orders" /><select v-model="store.status" aria-label="Filter order status"><option value="">All statuses</option><option value="PENDING_PAYMENT">Pending payment</option><option value="PAYMENT_CONFIRMED">Payment confirmed</option><option value="PREPARING">Preparing</option><option value="READY">Ready</option><option value="COMPLETED">Completed</option><option value="CANCELLED">Cancelled</option></select><button type="submit">Filter</button></form>
    <p v-if="store.errorMessage" class="form-error admin-message" role="alert">{{ store.errorMessage }}</p><p v-if="store.loading" class="state">Loading orders…</p>
    <div v-else class="table-shell"><table><thead><tr><th>Order</th><th>Customer</th><th>Created</th><th>Payment</th><th>Fulfillment</th><th>Total</th></tr></thead><tbody><tr v-for="order in store.items" :key="order.orderNumber"><td><RouterLink :to="`/admin/orders/${order.orderNumber}`"><strong>{{ order.orderNumber }}</strong></RouterLink></td><td>{{ order.customerName }}<small class="table-subcopy">{{ order.customerEmail }}</small></td><td>{{ formatDate(order.createdAt) }}</td><td><span class="status-pill">{{ humanizeStatus(order.paymentStatus) }}</span></td><td>{{ humanizeStatus(order.orderStatus) }}</td><td>{{ formatMoney(order.totalAmount, order.currency) }}</td></tr></tbody></table></div>
    <div class="pagination"><button :disabled="store.page === 0" @click="store.load(store.page - 1)">Previous</button><span>Page {{ store.page + 1 }} of {{ Math.max(store.totalPages, 1) }} · {{ store.totalElements }} orders</span><button :disabled="store.page + 1 >= store.totalPages" @click="store.load(store.page + 1)">Next</button></div>
  </main>
</template>
