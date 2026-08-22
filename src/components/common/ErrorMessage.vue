<template>
  <div class="error-message text-center py-5">
    <div class="mb-3">
      <i class="bi bi-exclamation-triangle display-1 text-danger"></i>
    </div>
    <h3 class="h5 text-muted mb-2">{{ title }}</h3>
    <p class="text-muted mb-4">{{ message }}</p>
    <button v-if="retryable" class="btn btn-primary" @click="$emit('retry')">
      <i class="bi bi-arrow-clockwise me-2"></i>Try Again
    </button>
  </div>
</template>

<script setup>
defineProps({
  title: {
    type: String,
    default: 'Something went wrong'
  },
  message: {
    type: String,
    default: 'An error occurred while processing your request.'
  },
  retryable: {
    type: Boolean,
    default: false
  }
})

defineEmits(['retry'])
</script>