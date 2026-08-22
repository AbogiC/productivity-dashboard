<template>
  <header class="app-header bg-body border-bottom px-4 py-3">
    <div class="d-flex align-items-center justify-content-between">
      <div class="d-flex align-items-center">
        <button 
          class="btn btn-link d-lg-none me-2 p-0" 
          @click="$emit('toggle-sidebar')"
        >
          <i class="bi bi-list fs-4"></i>
        </button>
        
        <div class="d-none d-md-block">
          <h2 class="h5 mb-0">{{ greeting }}, {{ settingsStore.dashboardSettings.userName }} 👋</h2>
          <p class="text-muted small mb-0">{{ currentDate }}</p>
        </div>
      </div>
      
      <!-- Rest of header remains the same -->
    </div>
  </header>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useThemeStore } from '../../stores/themeStore'
import { useNotificationStore } from '../../stores/notificationStore'
import { useSettingsStore } from '../../stores/settingsStore'
import { Modal } from 'bootstrap'

const router = useRouter()
const themeStore = useThemeStore()
const notificationStore = useNotificationStore()
const settingsStore = useSettingsStore()

// Rest of the script remains the same
</script>