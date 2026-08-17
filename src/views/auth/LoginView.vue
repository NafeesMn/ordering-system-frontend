<script setup lang="ts">
import { reactive } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { useAuthStore } from '@/stores/auth.store'

const authStore = useAuthStore()
const route = useRoute()
const router = useRouter()
const demoMode = import.meta.env.VITE_DEMO_MODE === 'true'
const form = reactive({ email: '', password: '' })

async function submit() {
  if (await authStore.login(form)) {
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/products'
    await router.replace(redirect)
  }
}
</script>

<template>
  <main class="auth-page">
    <section class="auth-card" aria-labelledby="login-title">
      <p class="eyebrow">Welcome back</p>
      <h1 id="login-title">Sign in</h1>
      <p class="auth-card__intro">Continue to your orders and checkout.</p>

      <form class="auth-form" @submit.prevent="submit">
        <label>
          Email
          <input v-model.trim="form.email" type="email" autocomplete="email" required maxlength="320" />
        </label>
        <label>
          Password
          <input v-model="form.password" type="password" autocomplete="current-password" required maxlength="72" />
        </label>
        <p v-if="authStore.errorMessage" class="form-error" role="alert">{{ authStore.errorMessage }}</p>
        <button type="submit" :disabled="authStore.loading">
          {{ authStore.loading ? 'Signing in…' : 'Sign in' }}
        </button>
      </form>

      <p class="auth-card__switch">New here? <RouterLink to="/register">Create an account</RouterLink></p>
      <aside v-if="demoMode" class="demo-note">
        <strong>Demo accounts</strong>
        <span>customer@example.com / password</span>
        <span>admin@example.com / password</span>
      </aside>
    </section>
  </main>
</template>
