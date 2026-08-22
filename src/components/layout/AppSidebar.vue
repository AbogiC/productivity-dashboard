<template>
  <aside class="app-sidebar d-flex flex-column" :class="{ show: isOpen }">
    <div class="p-3 border-bottom">
      <h1 class="h5 mb-0 fw-bold text-primary">
        <i class="bi bi-command me-2"></i>
        LifeOS
      </h1>
    </div>
    
    <nav class="nav flex-column p-3 flex-grow-1">
      <RouterLink 
        v-for="item in navItems" 
        :key="item.path"
        :to="item.path" 
        class="nav-link d-flex align-items-center py-2 px-3 mb-1 rounded"
        :class="{ active: isActive(item.path) }"
        @click="$emit('close')"
      >
        <i :class="`bi ${item.icon} me-3`"></i>
        <span>{{ item.label }}</span>
        <span v-if="item.badge" class="badge bg-primary ms-auto">{{ item.badge }}</span>
      </RouterLink>
    </nav>
    
    <div class="p-3 border-top">
      <div class="d-flex align-items-center">
        <div class="avatar-circle me-2">
          <span>A</span>
        </div>
        <div>
          <div class="fw-semibold small">Abednego</div>
          <div class="text-muted small">Pro User</div>
        </div>
      </div>
    </div>
  </aside>
</template>

<script setup>
import { useRoute } from 'vue-router'
import { useTaskStore } from '../../stores/taskStore'

defineProps({
  isOpen: {
    type: Boolean,
    default: false
  }
})

defineEmits(['close'])

const route = useRoute()
const taskStore = useTaskStore()

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: 'bi-grid-1x2' },
  { path: '/tasks', label: 'Tasks', icon: 'bi-check2-square', badge: taskStore.pendingTasks.length || null },
  { path: '/projects', label: 'Projects', icon: 'bi-folder' },
  { path: '/calendar', label: 'Calendar', icon: 'bi-calendar3' },
  { path: '/reminders', label: 'Reminders', icon: 'bi-bell' },
  { path: '/notes', label: 'Notes', icon: 'bi-journal-text' },
  { path: '/reflection', label: 'Reflection', icon: 'bi-journal-check' },
  { path: '/settings', label: 'Settings', icon: 'bi-gear' }
]

function isActive(path) {
  if (path === '/dashboard') {
    return route.path === '/dashboard'
  }
  return route.path.startsWith(path)
}
</script>

<style scoped>
.nav-link {
  color: var(--app-text-secondary);
  transition: all 0.2s ease;
}

.nav-link:hover {
  background: var(--app-bg);
  color: var(--app-text);
}

.nav-link.active {
  background: var(--app-primary);
  color: white;
}

.avatar-circle {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--app-primary);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
}
</style>