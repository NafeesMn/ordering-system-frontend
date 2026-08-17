<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'

import { fetchAdminCategories } from '@/api/admin.api'
import { useAdminProductStore } from '@/stores/adminProduct.store'
import type { AdminCategory, AdminProduct } from '@/types/admin'
import { formatMoney } from '@/utils/format'

const store = useAdminProductStore()
const categories = ref<AdminCategory[]>([])
const form = reactive({ productId: null as string | null, categoryId: '', name: '', description: '', price: 0, imageUrl: '', initialQuantity: 0 })

function edit(item: AdminProduct) {
  Object.assign(form, { productId: item.productId, categoryId: item.categoryId, name: item.name, description: item.description ?? '', price: item.price, imageUrl: item.imageUrl ?? '', initialQuantity: item.quantity })
}
function reset() { Object.assign(form, { productId: null, categoryId: categories.value[0]?.categoryId ?? '', name: '', description: '', price: 0, imageUrl: '', initialQuantity: 0 }) }
async function submit() {
  const payload = { categoryId: form.categoryId, name: form.name.trim(), description: form.description.trim() || null, price: form.price, imageUrl: form.imageUrl.trim() || null }
  if (await store.save(form.productId, payload, form.initialQuantity)) reset()
}

onMounted(async () => {
  const response = await fetchAdminCategories(0, 100)
  categories.value = response.content
  reset()
  await store.load()
})
</script>

<template>
  <main class="content-page">
    <header class="page-heading"><div><p class="eyebrow">Administration</p><h1>Products</h1><p class="lede">Maintain menu details, prices, availability, and opening stock.</p></div><RouterLink to="/admin">Admin home</RouterLink></header>
    <section class="admin-form-panel"><h2>{{ form.productId ? 'Edit product' : 'New product' }}</h2><form class="admin-form admin-form--product" @submit.prevent="submit"><label>Category<select v-model="form.categoryId" required><option v-for="category in categories" :key="category.categoryId" :value="category.categoryId">{{ category.name }}{{ category.status === 'INACTIVE' ? ' (inactive)' : '' }}</option></select></label><label>Name<input v-model="form.name" required maxlength="180" /></label><label>Price (MYR)<input v-model.number="form.price" required type="number" min="0" step="0.01" /></label><label v-if="!form.productId">Initial stock<input v-model.number="form.initialQuantity" required type="number" min="0" step="1" /></label><label class="admin-form__wide">Description<input v-model="form.description" maxlength="2000" /></label><label class="admin-form__wide">Image URL<input v-model="form.imageUrl" type="url" maxlength="1000" /></label><div class="form-actions admin-form__wide"><button class="primary-button" :disabled="store.saving || !categories.length">{{ store.saving ? 'Saving…' : 'Save product' }}</button><button v-if="form.productId" class="secondary-button" type="button" @click="reset">Cancel edit</button></div></form></section>
    <form class="admin-filter-bar" @submit.prevent="store.load(0)"><input v-model="store.search" type="search" placeholder="Search products" aria-label="Search products" /><select v-model="store.status" aria-label="Filter product status"><option value="">All statuses</option><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option></select><button type="submit">Filter</button></form>
    <p v-if="store.notice" class="notice" role="status">{{ store.notice }}</p><p v-if="store.errorMessage" class="form-error admin-message" role="alert">{{ store.errorMessage }}</p><p v-if="store.loading" class="state">Loading products…</p>
    <div v-else class="table-shell"><table><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th>Actions</th></tr></thead><tbody><tr v-for="item in store.items" :key="item.productId"><td><strong>{{ item.name }}</strong></td><td>{{ item.categoryName }}</td><td>{{ formatMoney(item.price, item.currency) }}</td><td>{{ item.quantity }}</td><td><span class="status-pill">{{ item.status }}</span></td><td class="table-actions"><button class="table-action" @click="edit(item)">Edit</button><button class="table-action table-action--muted" @click="store.toggle(item)">{{ item.status === 'ACTIVE' ? 'Disable' : 'Enable' }}</button></td></tr></tbody></table></div>
    <div class="pagination"><button :disabled="store.page === 0" @click="store.load(store.page - 1)">Previous</button><span>Page {{ store.page + 1 }} of {{ Math.max(store.totalPages, 1) }} · {{ store.totalElements }} products</span><button :disabled="store.page + 1 >= store.totalPages" @click="store.load(store.page + 1)">Next</button></div>
  </main>
</template>
