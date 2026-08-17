import { AxiosError, AxiosHeaders, type AxiosResponse } from 'axios'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { apiClient, configureApiAuthentication } from './apiClient'

const originalAdapter = apiClient.defaults.adapter

afterEach(() => {
  apiClient.defaults.adapter = originalAdapter
  configureApiAuthentication({
    accessToken: () => null,
    refresh: async () => false,
    expired: () => undefined,
  })
})

describe('API authentication interceptor', () => {
  it('refreshes once and retries a rejected authenticated request', async () => {
    let accessToken = 'expired-token'
    let adapterCalls = 0
    const refresh = vi.fn(async () => {
      accessToken = 'renewed-token'
      return true
    })
    configureApiAuthentication({ accessToken: () => accessToken, refresh, expired: vi.fn() })

    apiClient.defaults.adapter = async (config) => {
      adapterCalls += 1
      if (adapterCalls === 1) {
        throw unauthorized(config)
      }
      return response(config, { authorization: config.headers.get('Authorization') })
    }

    const result = await apiClient.get('/protected')

    expect(refresh).toHaveBeenCalledTimes(1)
    expect(adapterCalls).toBe(2)
    expect(result.data.authorization).toBe('Bearer renewed-token')
  })

  it('never starts an infinite refresh loop when the retry is also unauthorized', async () => {
    const refresh = vi.fn(async () => true)
    configureApiAuthentication({ accessToken: () => 'token', refresh, expired: vi.fn() })
    let adapterCalls = 0
    apiClient.defaults.adapter = async (config) => {
      adapterCalls += 1
      throw unauthorized(config)
    }

    await expect(apiClient.get('/protected')).rejects.toBeInstanceOf(AxiosError)
    expect(refresh).toHaveBeenCalledTimes(1)
    expect(adapterCalls).toBe(2)
  })
})

function unauthorized(config: AxiosError['config']) {
  return new AxiosError('Unauthorized', 'ERR_BAD_REQUEST', config, undefined, {
    config: config!,
    data: { code: 'AUTHENTICATION_REQUIRED' },
    headers: new AxiosHeaders(),
    status: 401,
    statusText: 'Unauthorized',
  })
}

function response(config: AxiosError['config'], data: unknown): AxiosResponse {
  return {
    config: config!,
    data,
    headers: new AxiosHeaders(),
    status: 200,
    statusText: 'OK',
  }
}
