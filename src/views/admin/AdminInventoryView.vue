<script setup lang="ts">
import { onMounted, reactive, watch } from 'vue'

import { useInventoryStore } from '@/stores/inventory.store'
import type { InventoryItem } from '@/types/inventory'
import { formatDate } from '@/utils/format'

const store = useInventoryStore()
const drafts = reactive<Record<string, number>>({})

watch(
  () => store.items,
  (items) => items.forEach((item) => { drafts[item.productId] = item.quantity }),
  { immediate: true },
)

function submitSearch(): void {
  void store.load(0)
}

async function save(item: InventoryItem): Promise<void> {
  const quantity = drafts[item.productId] ?? item.quantity
  if (Number.isInteger(quantity) && quantity >= 0) {
    await store.replaceQuantity(item.productId, quantity)
  }
}

onMounted(() => store.load())
</script>

<template>
  <main class="content-page">
    <header class="page-heading">
      <div>
        <p class="eyebrow">Administration</p>
        <h1>Inventory</h1>
        <p class="lede">Version-aware stock control. Concurrent changes are never silently overwritten.</p>
      </div>
      <RouterLink to="/admin">Admin home</RouterLink>
    </header>

    <form class="admin-search" role="search" @submit.prevent="submitSearch">
      <label class="sr-only" for="inventory-search">Search inventory by product</label>
      <input id="inventory-search" v-model="store.search" type="search" placeholder="Search products" />
      <button type="submit">Search</button>
    </form>

    <p v-if="store.notice" class="notice" role="status">{{ store.notice }}</p>
    <p v-if="store.errorMessage" class="form-error admin-message" role="alert">{{ store.errorMessage }}</p>
    <p v-if="store.loading" class="state" role="status">Loading inventory…</p>

    <template v-else>
      <div class="table-shell">
        <table>
          <thead>
            <tr>
              <th scope="col">Product</th>
              <th scope="col">Category</th>
              <th scope="col">Status</th>
              <th scope="col">Quantity</th>
              <th scope="col">Updated</th>
              <th scope="col"><span class="sr-only">Action</span></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in store.items" :key="item.productId">
              <td><strong>{{ item.productName }}</strong></td>
              <td>{{ item.categoryName }}</td>
              <td><span class="status-pill">{{ item.productStatus }}</span></td>
              <td>
                <label class="inventory-quantity">
                  <span class="sr-only">{{ item.productName }} quantity</span>
                  <input v-model.number="drafts[item.productId]" type="number" min="0" />
                </label>
              </td>
              <td>{{ formatDate(item.updatedAt) }}</td>
              <td>
                <button
                  class="table-action"
                  type="button"
                  :disabled="store.savingProductId === item.productId || drafts[item.productId] === item.quantity"
                  @click="save(item)"
                >
                  {{ store.savingProductId === item.productId ? 'Saving…' : 'Save' }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="pagination" aria-label="Inventory pagination">
        <button type="button" :disabled="store.page === 0" @click="store.load(store.page - 1)">Previous</button>
        <span>Page {{ store.page + 1 }} of {{ Math.max(store.totalPages, 1) }} · {{ store.totalElements }} products</span>
        <button type="button" :disabled="store.page + 1 >= store.totalPages" @click="store.load(store.page + 1)">Next</button>
      </div>
    </template>
  </main>
</template>
