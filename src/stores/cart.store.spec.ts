import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { addCartItem, fetchCart, removeCartItem, updateCartItem } from '@/api/cart.api'
import type { Cart } from '@/types/cart'
import { useCartStore } from './cart.store'

vi.mock('@/api/cart.api', () => ({
  addCartItem: vi.fn(),
  fetchCart: vi.fn(),
  removeCartItem: vi.fn(),
  updateCartItem: vi.fn(),
}))

const emptyCart: Cart = {
  cartId: '30000000-0000-0000-0000-000000000001',
  items: [],
  itemCount: 0,
  subtotal: 0,
  currency: 'MYR',
  updatedAt: '2026-08-17T07:00:00Z',
}

const populatedCart: Cart = {
  ...emptyCart,
  items: [{
    itemId: '40000000-0000-0000-0000-000000000001',
    productId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1',
    productName: 'Flat White',
    imageUrl: null,
    unitPrice: 12.5,
    quantity: 2,
    subtotal: 25,
    availableQuantity: 40,
    available: true,
  }],
  itemCount: 2,
  subtotal: 25,
}

describe('cart store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('loads the server-owned cart and derives its item count', async () => {
    vi.mocked(fetchCart).mockResolvedValue(populatedCart)
    const store = useCartStore()

    expect(await store.loadCart()).toBe(true)
    expect(store.itemCount).toBe(2)
    expect(store.items[0]?.productName).toBe('Flat White')
  })

  it('replaces local cart state with the authoritative add response', async () => {
    vi.mocked(addCartItem).mockResolvedValue(populatedCart)
    const store = useCartStore()

    expect(await store.addItem('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1')).toBe(true)
    expect(addCartItem).toHaveBeenCalledWith('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', 1)
    expect(store.cart).toEqual(populatedCart)
    expect(store.notice).toBe('Added to your cart.')
  })

  it('keeps a normalized error when a mutation fails', async () => {
    vi.mocked(updateCartItem).mockRejectedValue(new Error('offline'))
    const store = useCartStore()

    expect(await store.updateItem('item', 3)).toBe(false)
    expect(store.errorMessage).toBe('Something unexpected happened.')
    expect(store.mutating).toBe(false)
    expect(removeCartItem).not.toHaveBeenCalled()
  })
})
