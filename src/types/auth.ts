export type UserRole = 'ROLE_CUSTOMER' | 'ROLE_STAFF' | 'ROLE_ADMIN'

export interface AuthUser {
  publicId: string
  email: string
  name: string
  roles: UserRole[]
}

export interface AuthSession {
  accessToken: string
  tokenType: 'Bearer'
  expiresIn: number
  user: AuthUser
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegistrationDetails extends LoginCredentials {
  name: string
}
