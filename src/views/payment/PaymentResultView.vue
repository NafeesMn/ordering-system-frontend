<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'

import { usePaymentStore } from '@/stores/payment.store'
import { formatDate, formatMoney, humanizeStatus } from '@/utils/format'
import type { SandboxPaymentOutcome } from '@/types/payment'

const route = useRoute()
const store = usePaymentStore()
const invalidRequest = ref('')
const paymentId = computed(() => String(route.query.paymentId ?? ''))
const transactionId = computed(() => String(route.query.transactionId ?? ''))
const demoMode = import.meta.env.VITE_DEMO_MODE === 'true'

const title = computed(() => {
  if (store.current?.status === 'SUCCESS') return 'Payment confirmed'
  if (store.current?.status === 'FAILED') return 'Payment failed'
  return 'Awaiting confirmation'
})

const explanation = computed(() => {
  if (store.current?.status === 'SUCCESS') {
    return 'The signed provider webhook confirmed this payment and advanced the order.'
  }
  if (store.current?.status === 'FAILED') {
    return 'The provider reported failure. The order was cancelled and its stock was restored.'
  }
  return 'Returning to this page does not confirm payment. We are waiting for a verified provider webhook.'
})

async function simulate(outcome: SandboxPaymentOutcome): Promise<void> {
  if (transactionId.value) {
    await store.simulate(transactionId.value, outcome)
  }
}

onMounted(() => {
  if (!paymentId.value) {
    invalidRequest.value = 'The payment result URL is missing its payment identifier.'
    return
  }
  void store.load(paymentId.value)
})
</script>

<template>
  <main class="payment-result content-page content-page--narrow">
    <p class="eyebrow">Provider return</p>
    <p v-if="store.loading" class="state" role="status">Checking payment status…</p>
    <div v-else-if="invalidRequest || (store.errorMessage && !store.current)" class="state state--error" role="alert">
      <p>{{ invalidRequest || store.errorMessage }}</p>
      <RouterLink class="button-link" to="/orders">View orders</RouterLink>
    </div>
    <template v-else-if="store.current">
      <header class="payment-result__heading">
        <span class="payment-result__mark" aria-hidden="true">
          {{ store.current.status === 'SUCCESS' ? '✓' : store.current.status === 'FAILED' ? '×' : '…' }}
        </span>
        <h1>{{ title }}</h1>
        <p>{{ explanation }}</p>
      </header>

      <section class="payment-card">
        <div><span>Status</span><strong>{{ humanizeStatus(store.current.status) }}</strong></div>
        <div><span>Amount</span><strong>{{ formatMoney(store.current.amount, store.current.currency) }}</strong></div>
        <div><span>Provider</span><strong>{{ store.current.provider }}</strong></div>
        <div><span>Initiated</span><strong>{{ formatDate(store.current.createdAt) }}</strong></div>
      </section>

      <section v-if="demoMode && store.current.status === 'PROCESSING'" class="sandbox-panel">
        <p class="eyebrow">Sandbox provider</p>
        <h2>Simulate the provider callback</h2>
        <p>These demo controls create a server-signed webhook and pass it through the same verification and idempotency pipeline.</p>
        <div class="sandbox-panel__actions">
          <button class="primary-button" type="button" :disabled="store.mutating" @click="simulate('success')">
            Simulate success
          </button>
          <button class="danger-button" type="button" :disabled="store.mutating" @click="simulate('failure')">
            Simulate failure
          </button>
        </div>
      </section>

      <div class="payment-result__actions">
        <RouterLink class="button-link" :to="`/orders/${store.current.orderNumber}`">View order</RouterLink>
        <button
          v-if="store.current.status === 'PROCESSING'"
          class="text-button"
          type="button"
          :disabled="store.loading"
          @click="store.load(store.current.paymentId)"
        >
          Refresh status
        </button>
      </div>
      <p v-if="store.errorMessage" class="form-error" role="alert">{{ store.errorMessage }}</p>
    </template>
  </main>
</template>
