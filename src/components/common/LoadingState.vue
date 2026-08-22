<template>
  <div class="loading-state" :class="{ 'loading-overlay': overlay }">
    <div class="d-flex flex-column align-items-center justify-content-center py-5">
      <div class="spinner-border text-primary mb-3" role="status" :style="{ width: size + 'px', height: size + 'px' }">
        <span class="visually-hidden">Loading...</span>
      </div>
      <p v-if="message" class="text-muted mb-0">{{ message }}</p>
    </div>
  </div>
</template>

<script setup>
defineProps({
  message: {
    type: String,
    default: 'Loading...'
  },
  size: {
    type: Number,
    default: 40
  },
  overlay: {
    type: Boolean,
    default: false
  }
})
</script>

<style scoped>
.loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>