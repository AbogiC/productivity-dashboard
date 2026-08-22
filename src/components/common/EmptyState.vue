<template>
  <div class="text-center py-5">
    <div class="mb-3">
      <i :class="`bi ${icon} display-1 text-muted`"></i>
    </div>
    <h3 class="h5 text-muted mb-2">{{ title }}</h3>
    <p class="text-muted mb-4">{{ description }}</p>
    <button v-if="actionText" class="btn app-btn app-btn-primary" @click="$emit('action')">
      <i :class="`bi ${actionIcon || 'bi-plus-circle'} me-2`"></i>
      {{ actionText }}
    </button>
  </div>
</template>

<script setup>
defineProps({
  icon: {
    type: String,
    default: 'bi-inbox'
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  actionText: {
    type: String,
    default: ''
  },
  actionIcon: {
    type: String,
    default: ''
  }
})

defineEmits(['action'])
</script>