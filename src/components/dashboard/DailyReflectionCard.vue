<template>
  <div class="app-card">
    <div class="d-flex justify-content-between align-items-center">
      <div>
        <h3 class="h6 fw-bold mb-2">DAILY REFLECTION</h3>
        <p class="text-muted mb-0" v-if="hasTodayReflection">
          <i class="bi bi-check-circle-fill text-success me-2"></i>
          Today's reflection completed
        </p>
        <p class="text-muted mb-0" v-else>
          Take a moment to reflect on your day
        </p>
      </div>
      <RouterLink 
        to="/reflection" 
        class="btn app-btn"
        :class="hasTodayReflection ? 'btn-outline-secondary' : 'app-btn-primary'"
      >
        {{ hasTodayReflection ? 'View Reflection' : 'Complete Reflection' }}
      </RouterLink>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useReflectionStore } from '../../stores/reflectionStore'

const reflectionStore = useReflectionStore()

const hasTodayReflection = computed(() => reflectionStore.hasTodayReflection)
</script>