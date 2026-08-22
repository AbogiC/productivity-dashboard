<template>
  <div class="skeleton-loader" aria-hidden="true">
    <div class="skeleton-header mb-4">
      <div class="skeleton-line w-25 mb-2"></div>
      <div class="skeleton-line w-50"></div>
    </div>
    <div class="skeleton-body">
      <div v-for="i in count" :key="i" class="skeleton-card mb-3">
        <div class="skeleton-line w-75 mb-2"></div>
        <div class="skeleton-line w-100 mb-2"></div>
        <div class="skeleton-line w-50"></div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  count: {
    type: Number,
    default: 3
  }
})
</script>

<style scoped>
.skeleton-line {
  height: 12px;
  background: linear-gradient(90deg, var(--app-border) 25%, var(--app-hover-bg) 50%, var(--app-border) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
  border-radius: 4px;
}

.skeleton-card {
  padding: 1.5rem;
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius);
}

@keyframes shimmer {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}
</style>