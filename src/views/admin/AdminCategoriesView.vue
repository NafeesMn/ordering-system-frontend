<script setup lang="ts">
import { onMounted, reactive } from 'vue'
import { useAdminCategoryStore } from '@/stores/adminCategory.store'
import type { AdminCategory } from '@/types/admin'

const store = useAdminCategoryStore()
const form = reactive({ categoryId: null as string | null, name: '', description: '' })
function edit(item: AdminCategory) { form.categoryId = item.categoryId; form.name = item.name; form.description = item.description ?? '' }
function reset() { form.categoryId = null; form.name = ''; form.description = '' }
async function submit() { if (await store.save(form.categoryId, form.name, form.description)) reset() }
onMounted(() => store.load())
</script>

<template>
  <main class="content-page">
    <header class="page-heading"><div><p class="eyebrow">Administration</p><h1>Categories</h1><p class="lede">Organize the public menu without losing inactive records.</p></div><RouterLink to="/admin">Admin home</RouterLink></header>
    <section class="admin-form-panel"><h2>{{ form.categoryId ? 'Edit category' : 'New category' }}</h2><form class="admin-form" @submit.prevent="submit"><label>Name<input v-model="form.name" required maxlength="120" /></label><label>Description<input v-model="form.description" maxlength="1000" /></label><div class="form-actions"><button class="primary-button" :disabled="store.saving">{{ store.saving ? 'Saving…' : 'Save category' }}</button><button v-if="form.categoryId" class="secondary-button" type="button" @click="reset">Cancel edit</button></div></form></section>
    <form class="admin-filter-bar" @submit.prevent="store.load(0)"><input v-model="store.search" type="search" placeholder="Search categories" aria-label="Search categories" /><select v-model="store.status" aria-label="Filter category status"><option value="">All statuses</option><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option></select><button type="submit">Filter</button></form>
    <p v-if="store.notice" class="notice" role="status">{{ store.notice }}</p><p v-if="store.errorMessage" class="form-error admin-message" role="alert">{{ store.errorMessage }}</p><p v-if="store.loading" class="state">Loading categories…</p>
    <div v-else class="table-shell"><table><thead><tr><th>Name</th><th>Description</th><th>Status</th><th>Actions</th></tr></thead><tbody><tr v-for="item in store.items" :key="item.categoryId"><td><strong>{{ item.name }}</strong></td><td>{{ item.description || '—' }}</td><td><span class="status-pill">{{ item.status }}</span></td><td class="table-actions"><button class="table-action" @click="edit(item)">Edit</button><button class="table-action table-action--muted" @click="store.toggle(item)">{{ item.status === 'ACTIVE' ? 'Disable' : 'Enable' }}</button></td></tr></tbody></table></div>
    <div class="pagination"><button :disabled="store.page === 0" @click="store.load(store.page - 1)">Previous</button><span>Page {{ store.page + 1 }} of {{ Math.max(store.totalPages, 1) }} · {{ store.totalElements }} categories</span><button :disabled="store.page + 1 >= store.totalPages" @click="store.load(store.page + 1)">Next</button></div>
  </main>
</template>
