<template>
  <div class="accessibility-info" role="complementary" aria-label="Accessibility information">
    <button 
      class="btn btn-link btn-sm text-muted"
      @click="showInfo = !showInfo"
      :aria-expanded="showInfo"
    >
      <i class="bi bi-universal-access me-2"></i>
      Accessibility
    </button>
    
    <div v-if="showInfo" class="mt-2 p-3 bg-light rounded">
      <h6 class="fw-bold mb-2">Keyboard Shortcuts</h6>
      <ul class="list-unstyled mb-3">
        <li class="mb-1"><kbd>Ctrl</kbd> + <kbd>K</kbd> - Global Search</li>
        <li class="mb-1"><kbd>Ctrl</kbd> + <kbd>N</kbd> - New Task</li>
        <li class="mb-1"><kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>N</kbd> - New Note</li>
        <li class="mb-1"><kbd>Ctrl</kbd> + <kbd>P</kbd> - New Project</li>
        <li class="mb-1"><kbd>Esc</kbd> - Close Modal</li>
      </ul>
      
      <h6 class="fw-bold mb-2">Accessibility Features</h6>
      <ul class="list-unstyled">
        <li class="mb-1"><i class="bi bi-check-circle text-success me-2"></i>ARIA labels on all interactive elements</li>
        <li class="mb-1"><i class="bi bi-check-circle text-success me-2"></i>Keyboard navigation support</li>
        <li class="mb-1"><i class="bi bi-check-circle text-success me-2"></i>Screen reader announcements</li>
        <li class="mb-1"><i class="bi bi-check-circle text-success me-2"></i>High contrast mode</li>
        <li class="mb-1"><i class="bi bi-check-circle text-success me-2"></i>Reduced motion support</li>
      </ul>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const showInfo = ref(false)
</script>

<style scoped>
kbd {
  background: var(--app-card-bg);
  border: 1px solid var(--app-border);
  border-radius: 4px;
  padding: 0.125rem 0.375rem;
  font-size: 0.75rem;
}
</style>