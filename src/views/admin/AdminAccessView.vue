<script setup lang="ts">
import { onMounted } from 'vue'

import { useAdminDashboardStore } from '@/stores/adminDashboard.store'
import { formatDate, formatMoney, humanizeStatus } from '@/utils/format'

const store = useAdminDashboardStore()
onMounted(() => store.load())
</script>

<template>
  <main class="content-page">
    <header class="page-heading">
      <div><p class="eyebrow">Administration</p><h1>Operations</h1><p class="lede">A live view of orders, paid revenue, catalogue, and stock.</p></div>
    </header>
    <p v-if="store.errorMessage" class="form-error admin-message" role="alert">{{ store.errorMessage }}</p>
    <p v-if="store.loading" class="state" role="status">Loading dashboard…</p>
    <template v-else-if="store.dashboard">
      <section class="metric-grid" aria-label="Order metrics">
        <article><span>Total orders</span><strong>{{ store.dashboard.totalOrders }}</strong></article>
        <article><span>Completed</span><strong>{{ store.dashboard.completedOrders }}</strong></article>
        <article><span>Pending</span><strong>{{ store.dashboard.pendingOrders }}</strong></article>
        <article><span>Paid revenue</span><strong>{{ formatMoney(store.dashboard.revenue, store.dashboard.currency) }}</strong></article>
      </section>
      <section class="admin-card-grid admin-card-grid--four">
        <article class="admin-card"><span class="admin-card__index">01</span><h2>Products</h2><p>Create products, revise prices, and control visibility.</p><RouterLink class="button-link" to="/admin/products">Manage products</RouterLink></article>
        <article class="admin-card"><span class="admin-card__index">02</span><h2>Categories</h2><p>Organize the menu and control public category visibility.</p><RouterLink class="button-link" to="/admin/categories">Manage categories</RouterLink></article>
        <article class="admin-card"><span class="admin-card__index">03</span><h2>Inventory</h2><p>Apply version-safe stock corrections.</p><RouterLink class="button-link" to="/admin/inventory">Manage inventory</RouterLink></article>
        <article class="admin-card"><span class="admin-card__index">04</span><h2>Orders</h2><p>Find orders and advance paid fulfillment safely.</p><RouterLink class="button-link" to="/admin/orders">Manage orders</RouterLink></article>
      </section>
      <section class="dashboard-split">
        <article class="summary-card">
          <h2>Recent orders</h2><div v-if="!store.dashboard.recentOrders.length" class="muted-copy">No orders yet.</div>
          <RouterLink v-for="order in store.dashboard.recentOrders" :key="order.orderNumber" class="dashboard-row" :to="`/admin/orders/${order.orderNumber}`"><span><strong>{{ order.orderNumber }}</strong><small>{{ order.customerName }} · {{ formatDate(order.createdAt) }}</small></span><span><strong>{{ formatMoney(order.totalAmount, order.currency) }}</strong><small>{{ humanizeStatus(order.orderStatus) }}</small></span></RouterLink>
        </article>
        <article class="summary-card">
          <h2>Top selling products</h2><div v-if="!store.dashboard.topSellingProducts.length" class="muted-copy">Paid sales will appear here.</div>
          <div v-for="product in store.dashboard.topSellingProducts" :key="product.productId" class="dashboard-row"><span><strong>{{ product.productName }}</strong><small>{{ product.quantitySold }} sold</small></span><strong>{{ formatMoney(product.revenue, product.currency) }}</strong></div>
        </article>
      </section>
    </template>
  </main>
</template>
