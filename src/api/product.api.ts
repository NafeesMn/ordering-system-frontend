import { apiClient } from './apiClient'
import type { PageResponse, Product, ProductFilters } from '@/types/product'

export async function fetchProducts(filters: ProductFilters = {}): Promise<PageResponse<Product>> {
  const { data } = await apiClient.get<PageResponse<Product>>('/products', {
    params: filters,
  })
  return data
}

export async function fetchProduct(productId: string): Promise<Product> {
  const { data } = await apiClient.get<Product>(`/products/${productId}`)
  return data
}
