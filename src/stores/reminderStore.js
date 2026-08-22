import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { dataService } from '../services/dataService'

export const useReminderStore = defineStore('reminders', () => {
  const reminders = ref(dataService.getCollection('reminders'))
  const loading = ref(false)
  const error = ref(null)

  // Getters
  const upcomingReminders = computed(() => {
    const now = new Date()
    return reminders.value
      .filter(reminder => {
        if (reminder.isCompleted) return false
        const reminderDate = new Date(`${reminder.date}T${reminder.time}`)
        return reminderDate >= now
      })
      .sort((a, b) => {
        const dateA = new Date(`${a.date}T${a.time}`)
        const dateB = new Date(`${b.date}T${b.time}`)
        return dateA - dateB
      })
  })

  const todayReminders = computed(() => {
    const today = new Date().toDateString()
    return reminders.value.filter(reminder => {
      const reminderDate = new Date(reminder.date).toDateString()
      return reminderDate === today && !reminder.isCompleted
    })
    .sort((a, b) => a.time.localeCompare(b.time))
  })

  const overdueReminders = computed(() => {
    const now = new Date()
    return reminders.value.filter(reminder => {
      if (reminder.isCompleted) return false
      const reminderDate = new Date(`${reminder.date}T${reminder.time}`)
      return reminderDate < now
    })
  })

  const completedReminders = computed(() => {
    return reminders.value.filter(reminder => reminder.isCompleted)
  })

  // Actions
  function getReminderById(id) {
    return reminders.value.find(reminder => reminder.id === id)
  }

  function addReminder(reminder) {
    loading.value = true
    error.value = null
    
    try {
      const newReminder = {
        id: `rem_${Date.now()}`,
        description: '',
        priority: 'Medium',
        isCompleted: false,
        repeat: 'none',
        createdAt: new Date().toISOString(),
        ...reminder
      }
      
      dataService.addItem('reminders', newReminder)
      reminders.value.push(newReminder)
      
      return newReminder
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  function updateReminder(id, updates) {
    loading.value = true
    error.value = null
    
    try {
      const updatedReminder = dataService.updateItem('reminders', id, updates)
      
      const index = reminders.value.findIndex(reminder => reminder.id === id)
      if (index !== -1 && updatedReminder) {
        reminders.value[index] = updatedReminder
      }
      
      return updatedReminder
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  function deleteReminder(id) {
    loading.value = true
    error.value = null
    
    try {
      dataService.deleteItem('reminders', id)
      reminders.value = reminders.value.filter(reminder => reminder.id !== id)
      return true
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  function toggleComplete(id) {
    const reminder = getReminderById(id)
    if (reminder) {
      updateReminder(id, { isCompleted: !reminder.isCompleted })
    }
  }

  function snoozeReminder(id, minutes = 15) {
    const reminder = getReminderById(id)
    if (reminder) {
      const newDate = new Date()
      newDate.setMinutes(newDate.getMinutes() + minutes)
      
      updateReminder(id, {
        date: newDate.toISOString().split('T')[0],
        time: newDate.toTimeString().slice(0, 5)
      })
    }
  }

  function filterReminders(filter) {
    const now = new Date()
    const today = now.toDateString()
    
    switch (filter) {
      case 'today':
        return reminders.value.filter(reminder => {
          const reminderDate = new Date(reminder.date).toDateString()
          return reminderDate === today && !reminder.isCompleted
        })
      case 'upcoming':
        return reminders.value.filter(reminder => {
          if (reminder.isCompleted) return false
          const reminderDate = new Date(`${reminder.date}T${reminder.time}`)
          return reminderDate >= now
        })
      case 'overdue':
        return reminders.value.filter(reminder => {
          if (reminder.isCompleted) return false
          const reminderDate = new Date(`${reminder.date}T${reminder.time}`)
          return reminderDate < now
        })
      case 'completed':
        return reminders.value.filter(reminder => reminder.isCompleted)
      default:
        return reminders.value
    }
  }

  return {
    reminders,
    loading,
    error,
    upcomingReminders,
    todayReminders,
    overdueReminders,
    completedReminders,
    getReminderById,
    addReminder,
    updateReminder,
    deleteReminder,
    toggleComplete,
    snoozeReminder,
    filterReminders
  }
})