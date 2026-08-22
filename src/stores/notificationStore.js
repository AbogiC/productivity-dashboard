import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useNotificationStore = defineStore('notifications', () => {
  const notifications = ref([])
  const maxNotifications = 10

  // Getters
  const activeNotifications = computed(() => {
    return notifications.value.filter(notification => !notification.isDismissed)
  })

  const unreadCount = computed(() => {
    return activeNotifications.value.filter(notification => !notification.isRead).length
  })

  // Actions
  function addNotification(notification) {
    const newNotification = {
      id: `notif_${Date.now()}`,
      type: 'info',
      title: '',
      message: '',
      time: new Date(),
      isRead: false,
      isDismissed: false,
      icon: 'bi-bell',
      ...notification
    }
    
    notifications.value.unshift(newNotification)
    
    // Limit notifications
    if (notifications.value.length > maxNotifications) {
      notifications.value = notifications.value.slice(0, maxNotifications)
    }
    
    // Auto-dismiss after 10 seconds
    setTimeout(() => {
      dismissNotification(newNotification.id)
    }, 10000)
    
    return newNotification
  }

  function dismissNotification(id) {
    const notification = notifications.value.find(n => n.id === id)
    if (notification) {
      notification.isDismissed = true
    }
  }

  function markAsRead(id) {
    const notification = notifications.value.find(n => n.id === id)
    if (notification) {
      notification.isRead = true
    }
  }

  function markAllAsRead() {
    notifications.value.forEach(notification => {
      notification.isRead = true
    })
  }

  function clearAll() {
    notifications.value = []
  }

  function removeNotification(id) {
    notifications.value = notifications.value.filter(n => n.id !== id)
  }

  // Predefined notification types
  function notifyReminder(reminder) {
    addNotification({
      type: 'reminder',
      title: 'Reminder',
      message: reminder.title,
      icon: 'bi-bell',
      data: { reminderId: reminder.id }
    })
  }

  function notifyTaskDue(task) {
    addNotification({
      type: 'task',
      title: 'Task Due Soon',
      message: task.title,
      icon: 'bi-alarm',
      data: { taskId: task.id }
    })
  }

  function notifyProjectDeadline(project) {
    addNotification({
      type: 'project',
      title: 'Project Deadline Tomorrow',
      message: project.name,
      icon: 'bi-exclamation-triangle',
      data: { projectId: project.id }
    })
  }

  function notifyUnfinishedTasks(count) {
    addNotification({
      type: 'info',
      title: 'Unfinished Tasks',
      message: `You have ${count} unfinished tasks`,
      icon: 'bi-check2-square'
    })
  }

  function notifyReflectionNeeded() {
    addNotification({
      type: 'reflection',
      title: 'Daily Reflection',
      message: 'Take a moment to reflect on your day',
      icon: 'bi-journal-check'
    })
  }

  return {
    notifications,
    activeNotifications,
    unreadCount,
    addNotification,
    dismissNotification,
    markAsRead,
    markAllAsRead,
    clearAll,
    removeNotification,
    notifyReminder,
    notifyTaskDue,
    notifyProjectDeadline,
    notifyUnfinishedTasks,
    notifyReflectionNeeded
  }
})