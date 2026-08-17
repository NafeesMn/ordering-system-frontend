import type { PageResponse } from './product'

export interface InventoryItem {
  productId: string
  productName: string
  categoryId: string
  categoryName: string
  productStatus: 'ACTIVE' | 'INACTIVE'
  quantity: number
  version: number
  updatedAt: string
}

export type InventoryPage = PageResponse<InventoryItem>
