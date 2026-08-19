<script setup lang="ts">
import { onMounted } from 'vue'
import { useRoute } from 'vue-router'

import { useOrderStore } from '@/stores/order.store'
import { usePaymentStore } from '@/stores/payment.store'
import { formatDate, formatMoney, humanizeStatus } from '@/utils/format'
import { navigateToExternalUrl } from '@/utils/navigation'
import { isTerminalPaymentStatus, resolvePaymentEnvironment } from '@/utils/payment'

const route = useRoute()
const store = useOrderStore()
const paymentStore = usePaymentStore()
const orderNumber = String(route.params.orderNumber)
const paymentEnvironment = resolvePaymentEnvironment(import.meta.env.VITE_PAYMENT_ENVIRONMENT) === 'production'
  ? 'Bayarcash'
  : 'Bayarcash Sandbox'

onMounted(() => {
  paymentStore.clear()
  void store.loadOrder(orderNumber)
})

async function startPayment(): Promise<void> {
  const payment = await paymentStore.initiate(orderNumber)
  if (payment?.paymentUrl && !isTerminalPaymentStatus(payment.status)) {
    navigateToExternalUrl(payment.paymentUrl)
    return
  }
  await store.loadOrder(orderNumber)
}
</script>

<template>
  <main class="content-page content-page--narrow">
    <p v-if="store.loading" class="state" role="status">Loading order…</p>
    <div v-else-if="store.errorMessage && !store.current" class="state state--error" role="alert">
      <p>{{ store.errorMessage }}</p>
      <button type="button" @click="store.loadOrder(orderNumber)">Try again</button>
    </div>
    <template v-else-if="store.current">
      <header class="page-heading order-heading">
        <div>
          <p class="eyebrow">{{ humanizeStatus(store.current.orderStatus) }}</p>
          <h1>{{ store.current.orderNumber }}</h1>
          <p>{{ formatDate(store.current.createdAt) }}</p>
        </div>
        <RouterLink to="/orders">All orders</RouterLink>
      </header>
      <section class="confirmation-card">
        <h2>Items</h2>
        <div v-for="item in store.current.items" :key="item.productId" class="summary-row">
          <span>{{ item.quantity }} × {{ item.productName }} at {{ formatMoney(item.unitPrice, store.current.currency) }}</span>
          <strong>{{ formatMoney(item.subtotal, store.current.currency) }}</strong>
        </div>
        <div class="summary-row"><span>Subtotal</span><span>{{ formatMoney(store.current.subtotal, store.current.currency) }}</span></div>
        <div class="summary-row"><span>Tax</span><span>{{ formatMoney(store.current.tax, store.current.currency) }}</span></div>
        <div class="summary-row"><span>Delivery</span><span>{{ formatMoney(store.current.deliveryFee, store.current.currency) }}</span></div>
        <div class="summary-row summary-row--total"><span>Total</span><strong>{{ formatMoney(store.current.totalAmount, store.current.currency) }}</strong></div>
      </section>
      <section class="timeline-card">
        <h2>Status history</h2>
        <ol class="timeline">
          <li v-for="entry in store.current.statusHistory" :key="`${entry.newStatus}-${entry.createdAt}`">
            <strong>{{ humanizeStatus(entry.newStatus) }}</strong>
            <span>{{ formatDate(entry.createdAt) }}</span>
          </li>
        </ol>
      </section>
      <section class="payment-card order-payment-card">
        <div>
          <span>Payment status</span>
          <strong>{{ humanizeStatus(store.current.paymentStatus) }}</strong>
        </div>
        <button
          v-if="store.current.orderStatus === 'PENDING_PAYMENT' && store.current.paymentStatus === 'PENDING'"
          class="primary-button"
          type="button"
          :disabled="paymentStore.mutating"
          @click="startPayment"
        >
          {{ paymentStore.mutating ? 'Opening Bayarcash…' : `Continue to ${paymentEnvironment}` }}
        </button>
      </section>
      <p
        v-if="store.current.orderStatus === 'PENDING_PAYMENT' && store.current.paymentStatus === 'PENDING'"
        class="fine-print"
      >
        You will finish payment on Bayarcash's secure hosted checkout. The order updates only after the backend verifies the result.
      </p>
      <button
        v-if="store.current.cancellable"
        class="danger-button"
        type="button"
        :disabled="store.mutating"
        @click="store.cancel(orderNumber)"
      >
        {{ store.mutating ? 'Cancelling…' : 'Cancel order' }}
      </button>
      <p v-if="store.errorMessage" class="form-error" role="alert">{{ store.errorMessage }}</p>
      <p v-if="paymentStore.errorMessage" class="form-error" role="alert">{{ paymentStore.errorMessage }}</p>
    </template>
  </main>
</template>
