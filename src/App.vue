<template>
  <div id="app">
    <SkipLink />
    
    <AppLayout>
      <main id="main-content">
        <RouterView />
      </main>
    </AppLayout>
    
    <!-- Performance Monitor (Development only) -->
    <PerformanceMonitor v-if="isDev" />
    
    <!-- Accessibility Info -->
    <div class="position-fixed bottom-0 start-0 p-3 d-none d-md-block">
      <AccessibilityInfo />
    </div>
  </div>
</template>

<script setup>
import { onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useThemeStore } from './stores/themeStore'
import { startNotificationChecker, stopNotificationChecker } from './utils/notificationChecker'
import AppLayout from './components/layout/AppLayout.vue'
import PerformanceMonitor from './components/common/PerformanceMonitor.vue'
import AccessibilityInfo from './components/common/AccessibilityInfo.vue'
import SkipLink from './components/common/SkipLink.vue'

const themeStore = useThemeStore()
const router = useRouter()
const isDev = import.meta.env.DEV

// Global keyboard shortcuts setup
function setupKeyboardShortcuts() {
  const handleKeyDown = (event) => {
    const key = event.key.toLowerCase()
    const ctrl = event.ctrlKey || event.metaKey
    const shift = event.shiftKey
    const alt = event.altKey

    // Global Search: Ctrl+K
    if (ctrl && !shift && !alt && key === 'k') {
      event.preventDefault()
      openGlobalSearch()
    }
    
    // New Task: Ctrl+N
    if (ctrl && !shift && !alt && key === 'n') {
      event.preventDefault()
      router.push('/tasks')
    }
    
    // New Note: Ctrl+Shift+N
    if (ctrl && shift && !alt && key === 'n') {
      event.preventDefault()
      router.push('/notes')
    }
    
    // New Project: Ctrl+P
    if (ctrl && !shift && !alt && key === 'p') {
      event.preventDefault()
      router.push('/projects')
    }
    
    // Reminders: Ctrl+R
    if (ctrl && !shift && !alt && key === 'r') {
      event.preventDefault()
      router.push('/reminders')
    }
    
    // Close Modals: Escape
    if (!ctrl && !shift && !alt && key === 'escape') {
      closeModals()
    }
  }

  window.addEventListener('keydown', handleKeyDown)
  
  return () => {
    window.removeEventListener('keydown', handleKeyDown)
  }
}

function openGlobalSearch() {
  const modalElement = document.getElementById('globalSearchModal')
  if (modalElement) {
    import('bootstrap').then(({ Modal }) => {
      const modalInstance = Modal.getInstance(modalElement) || new Modal(modalElement)
      modalInstance.show()
    })
  }
}

function closeModals() {
  const openModals = document.querySelectorAll('.modal.show')
  openModals.forEach(modal => {
    import('bootstrap').then(({ Modal }) => {
      const modalInstance = Modal.getInstance(modal)
      if (modalInstance) {
        modalInstance.hide()
      }
    })
  })
}

let cleanupShortcuts = null

onMounted(() => {
  themeStore.initializeTheme()
  startNotificationChecker()
  cleanupShortcuts = setupKeyboardShortcuts()
})

onUnmounted(() => {
  stopNotificationChecker()
  if (cleanupShortcuts) {
    cleanupShortcuts()
  }
})
</script>

<style>
#app {
  min-height: 100vh;
}

/* Focus visible styles for accessibility */
:focus-visible {
  outline: 2px solid var(--app-primary) !important;
  outline-offset: 2px;
}
</style>