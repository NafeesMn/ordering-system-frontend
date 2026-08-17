import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

import {
  login as loginRequest,
  logout as logoutRequest,
  refreshSession,
  register as registerRequest,
} from '@/api/auth.api'
import { toApiError } from '@/api/apiClient'
import type { AuthSession, AuthUser, LoginCredentials, RegistrationDetails, UserRole } from '@/types/auth'

export const useAuthStore = defineStore('auth', () => {
  let sessionInitialization: Promise<boolean> | null = null
  const accessToken = ref<string | null>(null)
  const user = ref<AuthUser | null>(null)
  const initialized = ref(false)
  const loading = ref(false)
  const errorMessage = ref('')

  const authenticated = computed(() => Boolean(accessToken.value && user.value))
  const isAdmin = computed(() => hasRole('ROLE_ADMIN'))

  function applySession(session: AuthSession) {
    accessToken.value = session.accessToken
    user.value = session.user
    errorMessage.value = ''
    initialized.value = true
  }

  function clearSession() {
    accessToken.value = null
    user.value = null
    initialized.value = true
  }

  function hasRole(role: UserRole) {
    return user.value?.roles.includes(role) ?? false
  }

  async function login(credentials: LoginCredentials) {
    return authenticate(() => loginRequest(credentials))
  }

  async function register(details: RegistrationDetails) {
    return authenticate(() => registerRequest(details))
  }

  async function authenticate(action: () => Promise<AuthSession>) {
    loading.value = true
    errorMessage.value = ''
    try {
      applySession(await action())
      return true
    } catch (error) {
      clearSession()
      errorMessage.value = toApiError(error).message
      return false
    } finally {
      loading.value = false
    }
  }

  async function refresh() {
    try {
      applySession(await refreshSession())
      return true
    } catch {
      clearSession()
      return false
    }
  }

  async function ensureSession() {
    if (initialized.value) {
      return authenticated.value
    }
    sessionInitialization ??= refresh().finally(() => {
      sessionInitialization = null
    })
    return sessionInitialization
  }

  async function logout() {
    try {
      await logoutRequest()
    } finally {
      clearSession()
    }
  }

  return {
    accessToken,
    user,
    initialized,
    loading,
    errorMessage,
    authenticated,
    isAdmin,
    hasRole,
    login,
    register,
    refresh,
    ensureSession,
    logout,
    clearSession,
  }
})
