import axios from 'axios'

import { apiClient } from './apiClient'
import type {
  AuthSession,
  AuthUser,
  LoginCredentials,
  RegistrationDetails,
} from '@/types/auth'

const authClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '/api/v1',
  timeout: 10_000,
  headers: { Accept: 'application/json' },
  withCredentials: true,
})

export async function register(details: RegistrationDetails): Promise<AuthSession> {
  const { data } = await authClient.post<AuthSession>('/auth/register', details)
  return data
}

export async function login(credentials: LoginCredentials): Promise<AuthSession> {
  const { data } = await authClient.post<AuthSession>('/auth/login', credentials)
  return data
}

export async function refreshSession(): Promise<AuthSession> {
  const { data } = await authClient.post<AuthSession>('/auth/refresh')
  return data
}

export async function logout(): Promise<void> {
  await authClient.post('/auth/logout')
}

export async function fetchCurrentUser(): Promise<AuthUser> {
  const { data } = await apiClient.get<AuthUser>('/auth/me')
  return data
}
