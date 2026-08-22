<template>
  <div class="settings-view">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h1 class="h3 mb-0">Settings</h1>
    </div>

    <div class="row g-4">
      <!-- Appearance Settings -->
      <div class="col-lg-6">
        <div class="app-card h-100">
          <h2 class="h5 fw-bold mb-4">
            <i class="bi bi-palette me-2"></i>
            Appearance
          </h2>
          
          <div class="mb-3">
            <label class="form-label fw-semibold">Theme</label>
            <div class="btn-group w-100" role="group">
              <button 
                v-for="themeOption in themeOptions" 
                :key="themeOption.value"
                class="btn"
                :class="settingsStore.currentTheme === themeOption.value ? 'btn-primary' : 'btn-outline-primary'"
                @click="changeTheme(themeOption.value)"
              >
                <i :class="`bi ${themeOption.icon} me-2`"></i>
                {{ themeOption.label }}
              </button>
            </div>
          </div>
          
          <div class="mb-3">
            <label class="form-label fw-semibold">User Name</label>
            <input 
              v-model="dashboardSettings.userName"
              type="text" 
              class="form-control app-input"
              @change="saveUserName"
            >
          </div>
        </div>
      </div>

      <!-- Dashboard Widgets Settings -->
      <div class="col-lg-6">
        <div class="app-card h-100">
          <h2 class="h5 fw-bold mb-4">
            <i class="bi bi-grid me-2"></i>
            Dashboard Widgets
          </h2>
          
          <div v-for="widget in widgetOptions" :key="widget.value" class="d-flex align-items-center justify-content-between mb-3">
            <div>
              <div class="fw-semibold">{{ widget.label }}</div>
              <small class="text-muted">{{ widget.description }}</small>
            </div>
            <div class="form-check form-switch">
              <input 
                class="form-check-input" 
                type="checkbox" 
                :checked="settingsStore.widgetSettings[widget.value]"
                @change="toggleWidget(widget.value)"
              >
            </div>
          </div>
        </div>
      </div>

      <!-- Notification Settings -->
      <div class="col-lg-6">
        <div class="app-card h-100">
          <h2 class="h5 fw-bold mb-4">
            <i class="bi bi-bell me-2"></i>
            Notifications
          </h2>
          
          <div v-for="notification in notificationOptions" :key="notification.value" class="d-flex align-items-center justify-content-between mb-3">
            <div>
              <div class="fw-semibold">{{ notification.label }}</div>
              <small class="text-muted">{{ notification.description }}</small>
            </div>
            <div class="form-check form-switch">
              <input 
                class="form-check-input" 
                type="checkbox" 
                :checked="settingsStore.notificationSettings[notification.value]"
                @change="toggleNotification(notification.value)"
              >
            </div>
          </div>
        </div>
      </div>

      <!-- Data Management -->
      <div class="col-lg-6">
        <div class="app-card h-100">
          <h2 class="h5 fw-bold mb-4">
            <i class="bi bi-database me-2"></i>
            Data Management
          </h2>
          
          <!-- Data Stats -->
          <div class="row g-3 mb-4">
            <div v-for="stat in dataStats" :key="stat.label" class="col-6 col-md-4">
              <div class="text-center p-3 rounded bg-light">
                <div class="h4 mb-0 fw-bold">{{ stat.value }}</div>
                <small class="text-muted">{{ stat.label }}</small>
              </div>
            </div>
          </div>
          
          <!-- Export/Import -->
          <div class="mb-3">
            <label class="form-label fw-semibold">Export Data</label>
            <div class="d-grid">
              <button class="btn btn-outline-primary" @click="exportData">
                <i class="bi bi-download me-2"></i>
                Export All Data as JSON
              </button>
            </div>
          </div>
          
          <div class="mb-3">
            <label class="form-label fw-semibold">Import Data</label>
            <div class="d-grid">
              <input 
                ref="fileInput"
                type="file" 
                accept=".json"
                class="form-control app-input"
                @change="importData"
              >
            </div>
            <small class="text-muted">Select a JSON file previously exported from this app</small>
          </div>
          
          <!-- Clear Data -->
          <div>
            <label class="form-label fw-semibold text-danger">Danger Zone</label>
            <div class="d-grid">
              <button class="btn btn-outline-danger" @click="confirmClearData">
                <i class="bi bi-trash me-2"></i>
                Clear All Data
              </button>
            </div>
            <small class="text-muted">This will delete all your data and restore sample data</small>
          </div>
        </div>
      </div>

      <!-- About -->
      <div class="col-12">
        <div class="app-card">
          <h2 class="h5 fw-bold mb-3">
            <i class="bi bi-info-circle me-2"></i>
            About
          </h2>
          <p class="text-muted mb-2">
            LifeOS - Personal Productivity Dashboard
          </p>
          <p class="text-muted mb-0">
            Version 1.0.0 | Built with Vue 3, Pinia, Bootstrap 5
          </p>
        </div>
      </div>
    </div>

    <!-- Clear Data Confirmation Modal -->
    <ConfirmModal 
      modal-id="clearDataModal"
      title="Clear All Data"
      message="Are you sure you want to clear all data? This action cannot be undone and will restore sample data."
      confirm-text="Clear All Data"
      @confirm="clearAllData"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useSettingsStore } from '../stores/settingsStore'
import ConfirmModal from '../components/common/ConfirmModal.vue'
import { Modal } from 'bootstrap'

const settingsStore = useSettingsStore()
const fileInput = ref(null)
let clearModal = null

const themeOptions = [
  { label: 'Light', value: 'light', icon: 'bi-sun' },
  { label: 'Dark', value: 'dark', icon: 'bi-moon-stars' },
  { label: 'System', value: 'system', icon: 'bi-display' }
]

const widgetOptions = [
  { label: "Today's Overview", value: 'todayOverview', description: 'Show task and reminder statistics' },
  { label: "Today's Tasks", value: 'todayTasks', description: 'Show tasks due today' },
  { label: 'Upcoming Reminders', value: 'upcomingReminders', description: 'Show upcoming reminders' },
  { label: 'Active Projects', value: 'activeProjects', description: 'Show active project cards' },
  { label: 'Recent Notes', value: 'recentNotes', description: 'Show recently updated notes' },
  { label: 'Daily Reflection', value: 'dailyReflection', description: 'Show reflection status card' }
]

const notificationOptions = [
  { label: 'Task Due', value: 'taskDue', description: 'Notify when tasks are due soon' },
  { label: 'Project Deadline', value: 'projectDeadline', description: 'Notify when project deadlines approach' },
  { label: 'Reminder Upcoming', value: 'reminderUpcoming', description: 'Notify when reminders are near' },
  { label: 'Unfinished Tasks', value: 'unfinishedTasks', description: 'Evening reminder for incomplete tasks' },
  { label: 'Reflection Reminder', value: 'reflectionReminder', description: 'Remind to complete daily reflection' }
]

const dashboardSettings = computed(() => settingsStore.dashboardSettings)

const dataStats = computed(() => {
  const stats = settingsStore.getDataStats()
  return [
    { label: 'Tasks', value: stats.tasks },
    { label: 'Projects', value: stats.projects },
    { label: 'Notes', value: stats.notes },
    { label: 'Reminders', value: stats.reminders },
    { label: 'Reflections', value: stats.reflections },
    { label: 'Events', value: stats.events }
  ]
})

onMounted(() => {
  clearModal = new Modal(document.getElementById('clearDataModal'))
})

function changeTheme(theme) {
  settingsStore.updateSettings({ theme })
}

function toggleWidget(widgetName) {
  const currentValue = settingsStore.widgetSettings[widgetName]
  settingsStore.updateWidget(widgetName, !currentValue)
}

function toggleNotification(notificationName) {
  const currentValue = settingsStore.notificationSettings[notificationName]
  settingsStore.updateNotification(notificationName, !currentValue)
}

function saveUserName() {
  settingsStore.updateSettings({
    dashboard: {
      ...settingsStore.dashboardSettings,
      userName: dashboardSettings.value.userName
    }
  })
}

function exportData() {
  const jsonData = settingsStore.exportData()
  const blob = new Blob([jsonData], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `lifeos-backup-${new Date().toISOString().split('T')[0]}.json`
  link.click()
  URL.revokeObjectURL(url)
}

function importData(event) {
  const file = event.target.files[0]
  if (!file) return
  
  const reader = new FileReader()
  reader.onload = (e) => {
    try {
      const jsonData = e.target.result
      settingsStore.importData(jsonData)
    } catch (error) {
      console.error('Error importing data:', error)
      alert('Failed to import data. Please check the file format.')
    }
  }
  reader.readAsText(file)
  
  // Reset file input
  if (fileInput.value) {
    fileInput.value.value = ''
  }
}

function confirmClearData() {
  clearModal.show()
}

function clearAllData() {
  settingsStore.clearAllData()
}
</script>

<style scoped>
.form-check-input:checked {
  background-color: var(--app-primary);
  border-color: var(--app-primary);
}

.form-switch .form-check-input {
  cursor: pointer;
}

.btn-group .btn {
  transition: all 0.2s ease;
}

.btn-group .btn:not(.btn-primary) {
  background: transparent;
  color: var(--app-text);
  border-color: var(--app-border);
}

.btn-group .btn:not(.btn-primary):hover {
  background: var(--app-bg);
}
</style>