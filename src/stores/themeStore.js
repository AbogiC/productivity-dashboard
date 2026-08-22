import { defineStore } from 'pinia'
import { ref } from 'vue'
import { themeManager } from '../utils/themeManager'

export const useThemeStore = defineStore('theme', () => {
  const theme = ref(themeManager.getCurrentTheme())
  const sidebarOpen = ref(false)

  function initializeTheme() {
    themeManager.listenForSystemChanges()
    theme.value = themeManager.getCurrentTheme()
    themeManager.applyTheme(theme.value)
  }

  function toggleTheme() {
    theme.value = themeManager.toggleTheme()
  }

  function setTheme(newTheme) {
    theme.value = themeManager.setTheme(newTheme)
  }

  function toggleSidebar() {
    sidebarOpen.value = !sidebarOpen.value
  }

  function closeSidebar() {
    sidebarOpen.value = false
  }

  return {
    theme,
    sidebarOpen,
    initializeTheme,
    toggleTheme,
    setTheme,
    toggleSidebar,
    closeSidebar
  }
})