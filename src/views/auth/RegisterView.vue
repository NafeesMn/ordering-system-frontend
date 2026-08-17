<script setup lang="ts">
import { reactive } from 'vue'
import { useRouter } from 'vue-router'

import { useAuthStore } from '@/stores/auth.store'

const authStore = useAuthStore()
const router = useRouter()
const form = reactive({ name: '', email: '', password: '' })

async function submit() {
  if (await authStore.register(form)) {
    await router.replace('/products')
  }
}
</script>

<template>
  <main class="auth-page">
    <section class="auth-card" aria-labelledby="register-title">
      <p class="eyebrow">Join the table</p>
      <h1 id="register-title">Create account</h1>
      <p class="auth-card__intro">One account for checkout, order history, and delivery updates.</p>

      <form class="auth-form" @submit.prevent="submit">
        <label>
          Name
          <input v-model.trim="form.name" autocomplete="name" required maxlength="120" />
        </label>
        <label>
          Email
          <input v-model.trim="form.email" type="email" autocomplete="email" required maxlength="320" />
        </label>
        <label>
          Password
          <input
            v-model="form.password"
            type="password"
            autocomplete="new-password"
            required
            minlength="12"
            maxlength="72"
            aria-describedby="password-hint"
          />
        </label>
        <span id="password-hint" class="field-hint">Use at least 12 characters.</span>
        <p v-if="authStore.errorMessage" class="form-error" role="alert">{{ authStore.errorMessage }}</p>
        <button type="submit" :disabled="authStore.loading">
          {{ authStore.loading ? 'Creating account…' : 'Create account' }}
        </button>
      </form>

      <p class="auth-card__switch">Already registered? <RouterLink to="/login">Sign in</RouterLink></p>
    </section>
  </main>
</template>
