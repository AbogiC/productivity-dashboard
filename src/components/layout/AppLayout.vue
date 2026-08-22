<template>
  <div class="app-layout">
    <!-- Sidebar Overlay for Mobile -->
    <div 
      v-if="themeStore.sidebarOpen"
      class="sidebar-overlay d-lg-none"
      @click="themeStore.closeSidebar"
    ></div>
    
    <AppSidebar :is-open="themeStore.sidebarOpen" @close="themeStore.closeSidebar" />
    
    <div class="app-main" :class="{ 'sidebar-open': themeStore.sidebarOpen }">
      <AppHeader @toggle-sidebar="themeStore.toggleSidebar" />
      
      <main class="app-content p-3 p-md-4 pb-5 pb-lg-4">
        <slot />
      </main>
    </div>
    
    <!-- Mobile Bottom Navigation -->
    <MobileBottomNav />
    
    <!-- Global Components -->
    <NotificationToast />
    <GlobalSearch />
  </div>
</template>

<script setup>
import { useThemeStore } from '../../stores/themeStore'
import AppSidebar from './AppSidebar.vue'
import AppHeader from './AppHeader.vue'
import MobileBottomNav from './MobileBottomNav.vue'
import NotificationToast from '../common/NotificationToast.vue'
import GlobalSearch from '../common/GlobalSearch.vue'

const themeStore = useThemeStore()
</script>

<style scoped>
.app-content {
  max-width: 1400px;
  margin: 0 auto;
}

.sidebar-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 999;
}

.app-main.sidebar-open {
  margin-left: var(--app-sidebar-width);
}

@media (max-width: 768px) {
  .app-main.sidebar-open {
    margin-left: 0;
  }
}
</style>