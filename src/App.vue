<script setup lang="ts">
import { onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'

import { useAuthStore } from '@/stores/auth.store'
import { useCartStore } from '@/stores/cart.store'
import { useOrderStore } from '@/stores/order.store'
import { usePaymentStore } from '@/stores/payment.store'

const authStore = useAuthStore()
const cartStore = useCartStore()
const orderStore = useOrderStore()
const paymentStore = usePaymentStore()
const router = useRouter()

async function signOut() {
  await authStore.logout()
  await router.push('/products')
}

watch(
  () => authStore.authenticated,
  (authenticated) => {
    if (authenticated) {
      void cartStore.loadCart()
    } else {
      cartStore.clear()
      orderStore.clear()
      paymentStore.clear()
    }
  },
  { immediate: true },
)

onMounted(() => {
  void authStore.ensureSession()
})
</script>

<template>
  <div class="app-shell">
    <header class="site-header">
      <RouterLink class="brand" to="/products" aria-label="Ordering System home">
        <span class="brand__mark">O</span>
        <span>Ordering System</span>
      </RouterLink>
      <nav aria-label="Primary navigation">
        <RouterLink to="/products">Menu</RouterLink>
        <RouterLink to="/cart">Cart<span v-if="cartStore.itemCount"> ({{ cartStore.itemCount }})</span></RouterLink>
        <RouterLink to="/orders">Orders</RouterLink>
        <RouterLink v-if="authStore.isAdmin" to="/admin">Admin</RouterLink>
        <template v-if="authStore.authenticated">
          <span class="nav-identity">{{ authStore.user?.name }}</span>
          <button class="nav-action" type="button" @click="signOut">Sign out</button>
        </template>
        <RouterLink v-else to="/login">Sign in</RouterLink>
      </nav>
    </header>
    <RouterView />
    <footer>
      <span>Ordering System</span>
      <span>Phase 6 · Administration</span>
    </footer>
  </div>
</template>
