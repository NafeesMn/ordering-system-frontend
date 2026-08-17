export interface Product {
  publicId: string
  categoryId: string
  categoryName: string
  name: string
  description: string | null
  price: number
  currency: string
  imageUrl: string | null
  availableQuantity: number
  inStock: boolean
}

export interface Category {
  publicId: string
  name: string
}

export interface PageResponse<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
  first: boolean
  last: boolean
}

export interface ProductFilters {
  page?: number
  size?: number
  search?: string
  categoryId?: string
}
