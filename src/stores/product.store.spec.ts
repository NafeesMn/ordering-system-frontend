import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { fetchCategories } from '@/api/category.api'
import { fetchProducts } from '@/api/product.api'
import { useProductStore } from './product.store'

vi.mock('@/api/category.api', () => ({ fetchCategories: vi.fn() }))
vi.mock('@/api/product.api', () => ({ fetchProducts: vi.fn() }))

const product = {
  publicId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1',
  categoryId: '11111111-1111-1111-1111-111111111111',
  categoryName: 'Coffee',
  name: 'Flat White',
  description: 'Double espresso with silky steamed milk.',
  price: 12.5,
  currency: 'MYR',
  imageUrl: null,
  availableQuantity: 4,
  inStock: true,
}

describe('product store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('loads products using trimmed search and selected category', async () => {
    vi.mocked(fetchProducts).mockResolvedValue({
      content: [product],
      page: 0,
      size: 24,
      totalElements: 1,
      totalPages: 1,
      first: true,
      last: true,
    })
    const store = useProductStore()
    store.search = '  flat  '
    store.selectCategory(product.categoryId)

    await store.loadCatalog()

    expect(fetchProducts).toHaveBeenCalledWith({
      page: 0,
      size: 24,
      search: 'flat',
      categoryId: product.categoryId,
    })
    expect(store.products).toEqual([product])
    expect(store.hasProducts).toBe(true)
    expect(store.errorMessage).toBe('')
  })

  it('normalizes an API failure into UI state', async () => {
    vi.mocked(fetchProducts).mockRejectedValue(new Error('offline'))
    const store = useProductStore()

    await store.loadCatalog()

    expect(store.products).toEqual([])
    expect(store.errorMessage).toBe('Something unexpected happened.')
    expect(store.loading).toBe(false)
  })

  it('loads active categories', async () => {
    vi.mocked(fetchCategories).mockResolvedValue([
      { publicId: product.categoryId, name: 'Coffee' },
    ])
    const store = useProductStore()

    await store.loadCategories()

    expect(store.categories).toHaveLength(1)
  })
})
