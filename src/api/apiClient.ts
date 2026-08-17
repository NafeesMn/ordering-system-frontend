import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios'

export interface ApiError {
  status: number
  code: string
  message: string
}

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '/api/v1',
  timeout: 10_000,
  headers: {
    Accept: 'application/json',
  },
  withCredentials: true,
})

interface RetriableRequest extends InternalAxiosRequestConfig {
  _authenticationRetried?: boolean
}

interface AuthenticationHooks {
  accessToken: () => string | null
  refresh: () => Promise<boolean>
  expired: () => void
}

let authenticationHooks: AuthenticationHooks = {
  accessToken: () => null,
  refresh: async () => false,
  expired: () => undefined,
}
let refreshInFlight: Promise<boolean> | null = null

export function configureApiAuthentication(hooks: AuthenticationHooks) {
  authenticationHooks = hooks
}

apiClient.interceptors.request.use((config) => {
  const accessToken = authenticationHooks.accessToken()
  if (accessToken) {
    config.headers.set('Authorization', `Bearer ${accessToken}`)
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const request = error.config as RetriableRequest | undefined
    if (error.response?.status !== 401 || !request || request._authenticationRetried) {
      return Promise.reject(error)
    }

    request._authenticationRetried = true
    refreshInFlight ??= authenticationHooks.refresh().finally(() => {
      refreshInFlight = null
    })

    if (!(await refreshInFlight)) {
      authenticationHooks.expired()
      return Promise.reject(error)
    }

    const accessToken = authenticationHooks.accessToken()
    if (accessToken) {
      request.headers.set('Authorization', `Bearer ${accessToken}`)
    }
    return apiClient(request)
  },
)

export function toApiError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    return {
      status: error.response?.status ?? 0,
      code: error.response?.data?.code ?? 'NETWORK_ERROR',
      message: error.response?.data?.message ?? 'Unable to reach the ordering service.',
    }
  }

  return {
    status: 0,
    code: 'UNKNOWN_ERROR',
    message: 'Something unexpected happened.',
  }
}
