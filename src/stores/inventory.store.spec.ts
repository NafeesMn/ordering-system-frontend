import { AxiosError, AxiosHeaders, type AxiosResponse } from 'axios'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { fetchAdminInventory, replaceInventoryQuantity } from '@/api/admin.api'
import type { InventoryItem, InventoryPage } from '@/types/inventory'
import { useInventoryStore } from './inventory.store'

vi.mock('@/api/admin.api', () => ({
  fetchAdminInventory: vi.fn(),
  replaceInventoryQuantity: vi.fn(),
}))

const item: InventoryItem = {
  productId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1',
  productName: 'Flat White',
  categoryId: '11111111-1111-1111-1111-111111111111',
  categoryName: 'Coffee',
  productStatus: 'ACTIVE',
  quantity: 40,
  version: 0,
  updatedAt: '2026-08-17T08:00:00Z',
}

function page(content: InventoryItem[] = [item]): InventoryPage {
  return {
    content,
    page: 0,
    size: 20,
    totalElements: content.length,
    totalPages: content.length ? 1 : 0,
    first: true,
    last: true,
  }
}

describe('inventory store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('loads a searchable inventory page', async () => {
    vi.mocked(fetchAdminInventory).mockResolvedValue(page())
    const store = useInventoryStore()
    store.search = 'flat'

    expect(await store.load()).toBe(true)
    expect(fetchAdminInventory).toHaveBeenCalledWith(0, 20, 'flat')
    expect(store.items[0]?.quantity).toBe(40)
  })

  it('sends the observed version and applies the authoritative response', async () => {
    const updated = { ...item, quantity: 35, version: 1 }
    vi.mocked(fetchAdminInventory).mockResolvedValue(page())
    vi.mocked(replaceInventoryQuantity).mockResolvedValue(updated)
    const store = useInventoryStore()
    await store.load()

    expect(await store.replaceQuantity(item.productId, 35)).toBe(true)
    expect(replaceInventoryQuantity).toHaveBeenCalledWith(item.productId, 35, 0)
    expect(store.items[0]).toEqual(updated)
    expect(store.notice).toContain('Flat White')
  })

  it('reloads current stock instead of overwriting a concurrent change', async () => {
    const latest = { ...item, quantity: 32, version: 2 }
    vi.mocked(fetchAdminInventory)
      .mockResolvedValueOnce(page())
      .mockResolvedValueOnce(page([latest]))
    vi.mocked(replaceInventoryQuantity).mockRejectedValue(inventoryConflict())
    const store = useInventoryStore()
    await store.load()

    expect(await store.replaceQuantity(item.productId, 35)).toBe(false)
    expect(store.items[0]).toEqual(latest)
    expect(store.errorMessage).toContain('latest quantity')
  })
})

function inventoryConflict(): AxiosError {
  const response = {
    status: 409,
    statusText: 'Conflict',
    headers: new AxiosHeaders(),
    config: { headers: new AxiosHeaders() },
    data: { code: 'INVENTORY_CONFLICT', message: 'Inventory changed' },
  } as AxiosResponse
  return new AxiosError('conflict', 'ERR_BAD_REQUEST', response.config, undefined, response)
}
