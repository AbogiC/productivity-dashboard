<template>
  <a href="#main-content" class="skip-link">Skip to main content</a>
</template>

<script setup>
// Simple skip link for accessibility
</script>

<style scoped>
.skip-link {
  position: absolute;
  top: -40px;
  left: 0;
  background: var(--app-primary);
  color: white;
  padding: 8px 16px;
  z-index: 9999;
  transition: top 0.3s;
  text-decoration: none;
}

.skip-link:focus {
  top: 0;
}
</style>