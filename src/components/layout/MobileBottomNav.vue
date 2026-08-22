<template>
  <nav class="mobile-bottom-nav d-lg-none" aria-label="Mobile navigation">
    <RouterLink 
      v-for="item in navItems" 
      :key="item.path"
      :to="item.path" 
      class="bottom-nav-item"
      :class="{ active: isActive(item.path) }"
    >
      <i :class="`bi ${item.icon}`"></i>
      <span>{{ item.label }}</span>
    </RouterLink>
  </nav>
</template>

<script setup>
import { useRoute } from 'vue-router'

const route = useRoute()

const navItems = [
  { path: '/dashboard', label: 'Home', icon: 'bi-house' },
  { path: '/tasks', label: 'Tasks', icon: 'bi-check2-square' },
  { path: '/projects', label: 'Projects', icon: 'bi-folder' },
  { path: '/notes', label: 'Notes', icon: 'bi-journal-text' },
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
.mobile-bottom-nav {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: var(--app-card-bg);
  border-top: 1px solid var(--app-border);
  display: flex;
  justify-content: space-around;
  align-items: center;
  height: 60px;
  z-index: 1000;
  padding-bottom: env(safe-area-inset-bottom);
}

.bottom-nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  color: var(--app-text-secondary);
  font-size: 0.75rem;
  transition: color 0.2s ease;
  flex: 1;
}

.bottom-nav-item i {
  font-size: 1.25rem;
  margin-bottom: 2px;
}

.bottom-nav-item.active {
  color: var(--app-primary);
}

.bottom-nav-item:hover {
  color: var(--app-text);
}
</style>