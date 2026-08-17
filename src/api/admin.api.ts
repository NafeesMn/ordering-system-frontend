import { apiClient } from './apiClient'
import type { InventoryItem, InventoryPage } from '@/types/inventory'
import type {
  AdminCategory,
  AdminCategoryPage,
  AdminDashboard,
  AdminOrderDetail,
  AdminOrderPage,
  AdminProduct,
  AdminProductPage,
  CatalogStatus,
  ProductMutation,
} from '@/types/admin'
import type { OrderStatus } from '@/types/order'

export async function fetchAdminInventory(
  page = 0,
  size = 20,
  search = '',
): Promise<InventoryPage> {
  const { data } = await apiClient.get<InventoryPage>('/admin/inventory', {
    params: { page, size, search },
  })
  return data
}

export async function replaceInventoryQuantity(
  productId: string,
  quantity: number,
  version: number,
): Promise<InventoryItem> {
  const { data } = await apiClient.put<InventoryItem>(`/admin/inventory/${productId}`, {
    quantity,
    version,
  })
  return data
}

export async function fetchAdminDashboard(): Promise<AdminDashboard> {
  const { data } = await apiClient.get<AdminDashboard>('/admin/dashboard')
  return data
}

export async function fetchAdminCategories(
  page = 0,
  size = 20,
  search = '',
  status?: CatalogStatus,
): Promise<AdminCategoryPage> {
  const { data } = await apiClient.get<AdminCategoryPage>('/admin/categories', {
    params: { page, size, search, status },
  })
  return data
}

export async function createAdminCategory(payload: Pick<AdminCategory, 'name' | 'description'>) {
  const { data } = await apiClient.post<AdminCategory>('/admin/categories', payload)
  return data
}

export async function updateAdminCategory(
  categoryId: string,
  payload: Pick<AdminCategory, 'name' | 'description'>,
) {
  const { data } = await apiClient.put<AdminCategory>(`/admin/categories/${categoryId}`, payload)
  return data
}

export async function updateAdminCategoryStatus(categoryId: string, status: CatalogStatus) {
  const { data } = await apiClient.patch<AdminCategory>(`/admin/categories/${categoryId}/status`, { status })
  return data
}

export async function fetchAdminProducts(
  page = 0,
  size = 20,
  search = '',
  status?: CatalogStatus,
): Promise<AdminProductPage> {
  const { data } = await apiClient.get<AdminProductPage>('/admin/products', {
    params: { page, size, search, status },
  })
  return data
}

export async function createAdminProduct(payload: ProductMutation & { initialQuantity: number }) {
  const { data } = await apiClient.post<AdminProduct>('/admin/products', payload)
  return data
}

export async function updateAdminProduct(productId: string, payload: ProductMutation) {
  const { data } = await apiClient.put<AdminProduct>(`/admin/products/${productId}`, payload)
  return data
}

export async function updateAdminProductStatus(productId: string, status: CatalogStatus) {
  const { data } = await apiClient.patch<AdminProduct>(`/admin/products/${productId}/status`, { status })
  return data
}

export async function fetchAdminOrders(
  page = 0,
  size = 20,
  search = '',
  status?: OrderStatus,
): Promise<AdminOrderPage> {
  const { data } = await apiClient.get<AdminOrderPage>('/admin/orders', {
    params: { page, size, search, status },
  })
  return data
}

export async function fetchAdminOrder(orderNumber: string): Promise<AdminOrderDetail> {
  const { data } = await apiClient.get<AdminOrderDetail>(`/admin/orders/${orderNumber}`)
  return data
}

export async function updateAdminOrderStatus(orderNumber: string, status: OrderStatus) {
  const { data } = await apiClient.patch<AdminOrderDetail>(`/admin/orders/${orderNumber}/status`, { status })
  return data
}
