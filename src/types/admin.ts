import type { OrderItem, OrderStatus, OrderStatusEntry, PaymentStatus } from './order'
import type { PageResponse } from './product'

export type CatalogStatus = 'ACTIVE' | 'INACTIVE'

export interface AdminCategory {
  categoryId: string
  name: string
  description: string | null
  status: CatalogStatus
}

export interface AdminProduct {
  productId: string
  categoryId: string
  categoryName: string
  name: string
  description: string | null
  price: number
  currency: string
  imageUrl: string | null
  status: CatalogStatus
  quantity: number
  createdAt: string
  updatedAt: string
}

export interface AdminOrderSummary {
  orderNumber: string
  customerId: string
  customerName: string
  customerEmail: string
  totalAmount: number
  currency: string
  orderStatus: OrderStatus
  paymentStatus: PaymentStatus
  createdAt: string
}

export interface AdminOrderDetail extends AdminOrderSummary {
  items: OrderItem[]
  subtotal: number
  tax: number
  deliveryFee: number
  history: OrderStatusEntry[]
  updatedAt: string
  nextStatus: OrderStatus | null
}

export interface TopSellingProduct {
  productId: string
  productName: string
  quantitySold: number
  revenue: number
  currency: string
}

export interface AdminDashboard {
  totalOrders: number
  completedOrders: number
  pendingOrders: number
  revenue: number
  currency: string
  recentOrders: AdminOrderSummary[]
  topSellingProducts: TopSellingProduct[]
}

export interface ProductMutation {
  categoryId: string
  name: string
  description: string | null
  price: number
  imageUrl: string | null
}

export type AdminCategoryPage = PageResponse<AdminCategory>
export type AdminProductPage = PageResponse<AdminProduct>
export type AdminOrderPage = PageResponse<AdminOrderSummary>
