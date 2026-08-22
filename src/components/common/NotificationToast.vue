<template>
  <div class="toast-container position-fixed top-0 end-0 p-3" style="z-index: 1100;">
    <div 
      v-for="notification in notificationStore.activeNotifications" 
      :key="notification.id"
      class="toast show mb-2"
      role="alert"
    >
      <div class="toast-header">
        <i :class="`bi ${notification.icon} me-2 text-${getTypeClass(notification.type)}`"></i>
        <strong class="me-auto">{{ notification.title }}</strong>
        <small class="text-muted">{{ formatTime(notification.time) }}</small>
        <button 
          type="button" 
          class="btn-close" 
          @click="notificationStore.dismissNotification(notification.id)"
        ></button>
      </div>
      <div class="toast-body">
        <p class="mb-1">{{ notification.message }}</p>
        <div v-if="notification.data" class="mt-2">
          <button 
            v-if="notification.data.taskId"
            class="btn btn-sm btn-outline-primary"
            @click="navigateTo('/tasks')"
          >
            View Task
          </button>
          <button 
            v-if="notification.data.projectId"
            class="btn btn-sm btn-outline-primary"
            @click="navigateTo(`/projects/${notification.data.projectId}`)"
          >
            View Project
          </button>
          <button 
            v-if="notification.data.reminderId"
            class="btn btn-sm btn-outline-primary"
            @click="navigateTo('/reminders')"
          >
            View Reminder
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useNotificationStore } from '../../stores/notificationStore'

const router = useRouter()
const notificationStore = useNotificationStore()

function getTypeClass(type) {
  const classes = {
    'info': 'info',
    'reminder': 'warning',
    'task': 'primary',
    'project': 'danger',
    'reflection': 'success'
  }
  return classes[type] || 'info'
}

function navigateTo(route) {
  router.push(route)
}

function formatTime(time) {
  const now = new Date()
  const diff = Math.floor((now - time) / 1000) // seconds
  
  if (diff < 60) return 'Just now'
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return new Date(time).toLocaleDateString()
}
</script>