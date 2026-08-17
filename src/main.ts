import { createPinia } from 'pinia'
import { createApp } from 'vue'

import App from './App.vue'
import { configureApiAuthentication } from './api/apiClient'
import { router } from './router'
import { useAuthStore } from './stores/auth.store'
import './styles/main.css'

const pinia = createPinia()
const authStore = useAuthStore(pinia)

configureApiAuthentication({
  accessToken: () => authStore.accessToken,
  refresh: () => authStore.refresh(),
  expired: () => {
    authStore.clearSession()
    if (router.currentRoute.value.meta.requiresAuth) {
      void router.push({ name: 'login', query: { redirect: router.currentRoute.value.fullPath } })
    }
  },
})

createApp(App).use(pinia).use(router).mount('#app')
