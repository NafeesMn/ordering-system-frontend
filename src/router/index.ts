import {
  createRouter,
  createWebHistory,
  type RouterHistory,
  type RouteRecordRaw,
} from 'vue-router'

import { useAuthStore } from '@/stores/auth.store'
import type { UserRole } from '@/types/auth'
import AdminAccessView from '@/views/admin/AdminAccessView.vue'
import AdminCategoriesView from '@/views/admin/AdminCategoriesView.vue'
import AdminInventoryView from '@/views/admin/AdminInventoryView.vue'
import AdminOrderDetailView from '@/views/admin/AdminOrderDetailView.vue'
import AdminOrdersView from '@/views/admin/AdminOrdersView.vue'
import AdminProductsView from '@/views/admin/AdminProductsView.vue'
import LoginView from '@/views/auth/LoginView.vue'
import RegisterView from '@/views/auth/RegisterView.vue'
import CartView from '@/views/cart/CartView.vue'
import CheckoutView from '@/views/checkout/CheckoutView.vue'
import OrderDetailView from '@/views/orders/OrderDetailView.vue'
import OrderListView from '@/views/orders/OrderListView.vue'
import ProductDetailView from '@/views/products/ProductDetailView.vue'
import ProductListView from '@/views/products/ProductListView.vue'
import PaymentResultView from '@/views/payment/PaymentResultView.vue'

const routes: RouteRecordRaw[] = [
    { path: '/', redirect: '/products' },
    {
      path: '/products',
      name: 'products',
      component: ProductListView,
    },
    {
      path: '/products/:id',
      name: 'product-detail',
      component: ProductDetailView,
    },
    { path: '/login', name: 'login', component: LoginView, meta: { guestOnly: true } },
    { path: '/register', name: 'register', component: RegisterView, meta: { guestOnly: true } },
    {
      path: '/cart',
      name: 'cart',
      component: CartView,
      meta: { requiresAuth: true },
    },
    {
      path: '/checkout',
      name: 'checkout',
      component: CheckoutView,
      meta: { requiresAuth: true },
    },
    {
      path: '/orders',
      name: 'orders',
      component: OrderListView,
      meta: { requiresAuth: true },
    },
    {
      path: '/orders/:orderNumber',
      name: 'order-detail',
      component: OrderDetailView,
      meta: { requiresAuth: true },
    },
    {
      path: '/payment/result',
      name: 'payment-result',
      component: PaymentResultView,
      meta: { requiresAuth: true },
    },
    {
      path: '/admin',
      name: 'admin',
      component: AdminAccessView,
      meta: { requiresAuth: true, roles: ['ROLE_ADMIN'] satisfies UserRole[] },
    },
    {
      path: '/admin/inventory',
      name: 'admin-inventory',
      component: AdminInventoryView,
      meta: { requiresAuth: true, roles: ['ROLE_ADMIN'] satisfies UserRole[] },
    },
    {
      path: '/admin/products',
      name: 'admin-products',
      component: AdminProductsView,
      meta: { requiresAuth: true, roles: ['ROLE_ADMIN'] satisfies UserRole[] },
    },
    {
      path: '/admin/categories',
      name: 'admin-categories',
      component: AdminCategoriesView,
      meta: { requiresAuth: true, roles: ['ROLE_ADMIN'] satisfies UserRole[] },
    },
    {
      path: '/admin/orders',
      name: 'admin-orders',
      component: AdminOrdersView,
      meta: { requiresAuth: true, roles: ['ROLE_ADMIN'] satisfies UserRole[] },
    },
    {
      path: '/admin/orders/:orderNumber',
      name: 'admin-order-detail',
      component: AdminOrderDetailView,
      meta: { requiresAuth: true, roles: ['ROLE_ADMIN'] satisfies UserRole[] },
    },
  ]

export function createAppRouter(history: RouterHistory = createWebHistory(import.meta.env.BASE_URL)) {
  const appRouter = createRouter({ history, routes })

  appRouter.beforeEach(async (to) => {
    const authStore = useAuthStore()
    const requiresAuth = Boolean(to.meta.requiresAuth)
    const guestOnly = Boolean(to.meta.guestOnly)
    const requiredRoles = (to.meta.roles ?? []) as UserRole[]

    if ((requiresAuth || guestOnly) && !authStore.initialized) {
      await authStore.ensureSession()
    }
    if (requiresAuth && !authStore.authenticated) {
      return { name: 'login', query: { redirect: to.fullPath } }
    }
    if (to.path.startsWith('/admin') && !authStore.isAdmin) {
      return { name: 'products' }
    }
    if (requiredRoles.length > 0 && !requiredRoles.every(authStore.hasRole)) {
      return { name: 'products' }
    }
    if (guestOnly && authStore.authenticated) {
      return { name: 'products' }
    }
    return true
  })

  return appRouter
}

export const router = createAppRouter()
