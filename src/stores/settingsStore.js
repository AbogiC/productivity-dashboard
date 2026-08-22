import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { dataService } from '../services/dataService'
import { storageService } from '../services/storageService'

export const useSettingsStore = defineStore('settings', () => {
  const settings = ref(dataService.getCollection('settings') || {
    theme: 'light',
    widgets: {
      todayOverview: true,
      todayTasks: true,
      upcomingReminders: true,
      activeProjects: true,
      recentNotes: true,
      dailyReflection: true
    },
    notifications: {
      taskDue: true,
      projectDeadline: true,
      reminderUpcoming: true,
      unfinishedTasks: true,
      reflectionReminder: true
    },
    dashboard: {
      showQuickActions: true,
      showGreeting: true,
      userName: 'Abednego'
    }
  })

  const loading = ref(false)
  const error = ref(null)

  // Getters
  const currentTheme = computed(() => settings.value.theme)
  const widgetSettings = computed(() => settings.value.widgets)
  const notificationSettings = computed(() => settings.value.notifications)
  const dashboardSettings = computed(() => settings.value.dashboard)

  // Actions
  function updateSettings(updates) {
    loading.value = true
    error.value = null
    
    try {
      settings.value = {
        ...settings.value,
        ...updates
      }
      
      dataService.updateItem('settings', 'settings', settings.value)
      
      // Apply theme if changed
      if (updates.theme) {
        applyTheme(updates.theme)
      }
      
      return settings.value
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  function updateWidget(widgetName, value) {
    const widgets = {
      ...settings.value.widgets,
      [widgetName]: value
    }
    updateSettings({ widgets })
  }

  function updateNotification(notificationName, value) {
    const notifications = {
      ...settings.value.notifications,
      [notificationName]: value
    }
    updateSettings({ notifications })
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('theme', theme)
  }

  function exportData() {
    return storageService.exportData()
  }

  function importData(jsonData) {
    loading.value = true
    error.value = null
    
    try {
      const success = storageService.importData(jsonData)
      
      if (success) {
        // Reload data from storage
        window.location.reload()
      }
      
      return success
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  function clearAllData() {
    loading.value = true
    error.value = null
    
    try {
      storageService.clear()
      
      // Reinitialize with fresh data
      dataService.initializeSampleData()
      
      // Reload the page
      window.location.reload()
      
      return true
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  function getDataStats() {
    const stats = {
      tasks: dataService.getCollection('tasks').length,
      projects: dataService.getCollection('projects').length,
      notes: dataService.getCollection('notes').length,
      reminders: dataService.getCollection('reminders').length,
      reflections: dataService.getCollection('reflections').length,
      events: dataService.getCollection('calendar_events').length
    }
    return stats
  }

  return {
    settings,
    loading,
    error,
    currentTheme,
    widgetSettings,
    notificationSettings,
    dashboardSettings,
    updateSettings,
    updateWidget,
    updateNotification,
    applyTheme,
    exportData,
    importData,
    clearAllData,
    getDataStats
  }
})