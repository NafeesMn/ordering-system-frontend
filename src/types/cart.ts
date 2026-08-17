export interface CartItem {
  itemId: string
  productId: string
  productName: string
  imageUrl: string | null
  unitPrice: number
  quantity: number
  subtotal: number
  availableQuantity: number
  available: boolean
}

export interface Cart {
  cartId: string
  items: CartItem[]
  itemCount: number
  subtotal: number
  currency: string
  updatedAt: string
}
