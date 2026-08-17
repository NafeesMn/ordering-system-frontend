import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  login as loginRequest,
  logout as logoutRequest,
  refreshSession,
  register as registerRequest,
} from '@/api/auth.api'
import type { AuthSession } from '@/types/auth'
import { useAuthStore } from './auth.store'

vi.mock('@/api/auth.api', () => ({
  login: vi.fn(),
  logout: vi.fn(),
  refreshSession: vi.fn(),
  register: vi.fn(),
}))

const customerSession: AuthSession = {
  accessToken: 'access-token',
  tokenType: 'Bearer',
  expiresIn: 900,
  user: {
    publicId: '20000000-0000-0000-0000-000000000001',
    email: 'customer@example.com',
    name: 'Demo Customer',
    roles: ['ROLE_CUSTOMER'],
  },
}

describe('auth store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('keeps access tokens in memory after login', async () => {
    const persistentStorageWrite = vi.spyOn(Storage.prototype, 'setItem')
    vi.mocked(loginRequest).mockResolvedValue(customerSession)
    const store = useAuthStore()

    const authenticated = await store.login({ email: 'customer@example.com', password: 'password' })

    expect(authenticated).toBe(true)
    expect(store.accessToken).toBe('access-token')
    expect(store.user).toEqual(customerSession.user)
    expect(persistentStorageWrite).not.toHaveBeenCalled()
  })

  it('restores a session once from the HttpOnly refresh cookie', async () => {
    vi.mocked(refreshSession).mockResolvedValue(customerSession)
    const store = useAuthStore()

    expect(await store.ensureSession()).toBe(true)
    expect(await store.ensureSession()).toBe(true)
    expect(refreshSession).toHaveBeenCalledTimes(1)
  })

  it('clears memory even if the logout request fails', async () => {
    vi.mocked(loginRequest).mockResolvedValue(customerSession)
    vi.mocked(logoutRequest).mockRejectedValue(new Error('offline'))
    const store = useAuthStore()
    await store.login({ email: 'customer@example.com', password: 'password' })

    await expect(store.logout()).rejects.toThrow('offline')
    expect(store.authenticated).toBe(false)
    expect(store.accessToken).toBeNull()
  })

  it('normalizes a registration failure without retaining a session', async () => {
    vi.mocked(registerRequest).mockRejectedValue(new Error('unavailable'))
    const store = useAuthStore()

    expect(await store.register({
      name: 'New Customer',
      email: 'new@example.com',
      password: 'correct-horse-battery',
    })).toBe(false)
    expect(store.authenticated).toBe(false)
    expect(store.errorMessage).toBe('Something unexpected happened.')
  })
})
