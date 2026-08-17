<script setup lang="ts">
import type { Product } from '@/types/product'
import { formatMoney } from '@/utils/format'

const props = defineProps<{
  product: Product
  adding?: boolean
}>()

defineEmits<{
  add: [productId: string]
}>()

const formattedPrice = formatMoney(props.product.price, props.product.currency)
</script>

<template>
  <article class="product-card">
    <div class="product-card__image-wrap">
      <img
        v-if="product.imageUrl"
        class="product-card__image"
        :src="product.imageUrl"
        :alt="product.name"
      />
      <div v-else class="product-card__placeholder" aria-hidden="true">OS</div>
      <span class="product-card__category">{{ product.categoryName }}</span>
    </div>
    <div class="product-card__body">
      <div>
        <h2><RouterLink :to="`/products/${product.publicId}`">{{ product.name }}</RouterLink></h2>
        <p>{{ product.description }}</p>
      </div>
      <div class="product-card__footer">
        <div>
          <strong>{{ formattedPrice }}</strong>
          <span :class="['stock', { 'stock--out': !product.inStock }]">
            {{ product.inStock ? `${product.availableQuantity} available` : 'Out of stock' }}
          </span>
        </div>
        <button
          class="add-button"
          type="button"
          :disabled="!product.inStock || adding"
          @click="$emit('add', product.publicId)"
        >
          {{ adding ? 'Adding…' : 'Add' }}
        </button>
      </div>
    </div>
  </article>
</template>
