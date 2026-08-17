import type { PageResponse } from './product'

export type OrderStatus =
  | 'PENDING_PAYMENT'
  | 'PAYMENT_CONFIRMED'
  | 'PREPARING'
  | 'READY'
  | 'COMPLETED'
  | 'CANCELLED'

export type PaymentStatus =
  | 'PENDING'
  | 'PROCESSING'
  | 'SUCCESS'
  | 'FAILED'
  | 'CANCELLED'
  | 'REFUNDED'

export interface OrderItem {
  productId: string
  productName: string
  unitPrice: number
  quantity: number
  subtotal: number
}

export interface OrderStatusEntry {
  previousStatus: OrderStatus | null
  newStatus: OrderStatus
  changedBy: string
  createdAt: string
}

export interface OrderSummary {
  orderNumber: string
  totalAmount: number
  currency: string
  orderStatus: OrderStatus
  paymentStatus: PaymentStatus
  createdAt: string
}

export interface OrderDetail extends OrderSummary {
  items: OrderItem[]
  subtotal: number
  tax: number
  deliveryFee: number
  statusHistory: OrderStatusEntry[]
  updatedAt: string
  cancellable: boolean
}

export type OrderPage = PageResponse<OrderSummary>
