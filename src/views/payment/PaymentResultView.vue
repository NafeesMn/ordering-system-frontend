<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute, type LocationQuery } from 'vue-router'

import { usePaymentStore } from '@/stores/payment.store'
import type { PaymentStatus } from '@/types/order'
import { formatDate, formatMoney, humanizeStatus } from '@/utils/format'
import {
  isBayarcashProvider,
  isTerminalPaymentStatus,
  resolvePaymentEnvironment,
} from '@/utils/payment'

const POLL_INTERVAL_MS = 2_500
const MAX_POLL_ATTEMPTS = 12

const STATUS_PRESENTATION: Record<PaymentStatus, { title: string; explanation: string; mark: string }> = {
  PENDING: {
    title: 'Awaiting payment',
    explanation: 'Bayarcash has not confirmed a payment attempt yet. We will keep checking securely.',
    mark: '…',
  },
  PROCESSING: {
    title: 'Verifying payment',
    explanation: 'Returning from Bayarcash does not confirm payment. We are waiting for verified backend status.',
    mark: '…',
  },
  SUCCESS: {
    title: 'Payment confirmed',
    explanation: 'The backend verified the Bayarcash result and advanced the order.',
    mark: '✓',
  },
  FAILED: {
    title: 'Payment failed',
    explanation: 'The backend records this Bayarcash payment attempt as unsuccessful.',
    mark: '×',
  },
  CANCELLED: {
    title: 'Payment cancelled',
    explanation: 'The backend records this Bayarcash payment attempt as cancelled.',
    mark: '×',
  },
  REFUNDED: {
    title: 'Payment refunded',
    explanation: 'The backend records this payment as refunded.',
    mark: '↩',
  },
}

const route = useRoute()
const store = usePaymentStore()
const invalidRequest = ref('')
const pollingExhausted = ref(false)
const paymentId = computed(() =>
  typeof route.query.paymentId === 'string' ? route.query.paymentId.trim() : '',
)
const sandboxMode = resolvePaymentEnvironment(import.meta.env.VITE_PAYMENT_ENVIRONMENT) === 'sandbox'
let pollingTimer: number | undefined
let pollingGeneration = 0
let pollingAttempts = 0

const presentation = computed(() => {
  const status = store.current?.status ?? 'PENDING'
  return STATUS_PRESENTATION[status]
})
const terminalStatus = computed(() =>
  store.current ? isTerminalPaymentStatus(store.current.status) : false,
)
const providerName = computed(() =>
  store.current && isBayarcashProvider(store.current.provider)
    ? 'Bayarcash'
    : store.current?.provider,
)
const markClass = computed(() => {
  switch (store.current?.status) {
    case 'SUCCESS':
      return 'payment-result__mark--success'
    case 'FAILED':
    case 'CANCELLED':
      return 'payment-result__mark--failure'
    case 'REFUNDED':
      return 'payment-result__mark--refunded'
    default:
      return 'payment-result__mark--pending'
  }
})

function invalidatePolling(): number {
  pollingGeneration += 1
  if (pollingTimer !== undefined) {
    window.clearTimeout(pollingTimer)
    pollingTimer = undefined
  }
  return pollingGeneration
}

function schedulePolling(id: string, generation: number): void {
  if (
    generation !== pollingGeneration ||
    (store.current !== null && store.current.paymentId !== id) ||
    terminalStatus.value
  ) {
    return
  }
  if (pollingAttempts >= MAX_POLL_ATTEMPTS) {
    pollingExhausted.value = true
    return
  }

  pollingTimer = window.setTimeout(async () => {
    pollingTimer = undefined
    pollingAttempts += 1
    await store.load(id, { background: true })
    if (generation === pollingGeneration) {
      schedulePolling(id, generation)
    }
  }, POLL_INTERVAL_MS)
}

async function beginStatusCheck(id: string, providerReturn: LocationQuery): Promise<void> {
  const generation = invalidatePolling()
  pollingAttempts = 0
  pollingExhausted.value = false
  invalidRequest.value = ''
  store.clear()

  if (!id) {
    invalidRequest.value = 'The payment result URL is missing its payment identifier.'
    return
  }

  await store.load(id, { providerReturn })
  if (generation === pollingGeneration) {
    schedulePolling(id, generation)
  }
}

async function refreshStatus(): Promise<void> {
  const id = paymentId.value
  if (!id) return

  const generation = invalidatePolling()
  pollingAttempts = 0
  pollingExhausted.value = false
  await store.load(id, { background: true })
  if (generation === pollingGeneration) {
    schedulePolling(id, generation)
  }
}

watch(
  [paymentId, () => route.query],
  ([id, providerReturn]) => void beginStatusCheck(id, providerReturn),
  { immediate: true },
)
onBeforeUnmount(invalidatePolling)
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
        <span class="payment-result__mark" :class="markClass" aria-hidden="true">
          {{ presentation.mark }}
        </span>
        <h1>{{ presentation.title }}</h1>
        <p>{{ presentation.explanation }}</p>
      </header>

      <section class="payment-card">
        <div><span>Status</span><strong>{{ humanizeStatus(store.current.status) }}</strong></div>
        <div><span>Amount</span><strong>{{ formatMoney(store.current.amount, store.current.currency) }}</strong></div>
        <div><span>Provider</span><strong>{{ providerName }}</strong></div>
        <div><span>Initiated</span><strong>{{ formatDate(store.current.createdAt) }}</strong></div>
      </section>

      <section v-if="sandboxMode && isBayarcashProvider(store.current.provider)" class="sandbox-panel">
        <p class="eyebrow">Bayarcash Sandbox</p>
        <h2>Test payment environment</h2>
        <p>
          This payment uses Bayarcash's hosted sandbox. A browser return is displayed only after the
          backend verifies Bayarcash's signed payment fields.
        </p>
      </section>

      <div class="payment-result__actions">
        <RouterLink class="button-link" :to="`/orders/${store.current.orderNumber}`">View order</RouterLink>
        <button
          v-if="!terminalStatus"
          class="text-button"
          type="button"
          :disabled="store.refreshing"
          @click="refreshStatus"
        >
          {{ store.refreshing ? 'Refreshing…' : 'Refresh status' }}
        </button>
      </div>
      <p v-if="!terminalStatus && !pollingExhausted" class="fine-print payment-result__polling" role="status">
        Checking automatically for a verified result…
      </p>
      <p v-else-if="!terminalStatus" class="fine-print payment-result__polling" role="status">
        Confirmation is taking longer than expected. You can refresh the status or return to your orders.
      </p>
      <p v-if="store.errorMessage" class="form-error" role="alert">{{ store.errorMessage }}</p>
    </template>
  </main>
</template>
