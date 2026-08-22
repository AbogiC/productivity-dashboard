import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { dataService } from '../services/dataService'

export const useCalendarStore = defineStore('calendar', () => {
  const events = ref(dataService.getCollection('calendar_events'))
  const loading = ref(false)
  const error = ref(null)
  const currentView = ref('month')
  const currentDate = ref(new Date())

  // Getters
  const currentMonthEvents = computed(() => {
    const year = currentDate.value.getFullYear()
    const month = currentDate.value.getMonth()
    
    return events.value.filter(event => {
      const eventDate = new Date(event.startDate)
      return eventDate.getFullYear() === year && eventDate.getMonth() === month
    })
  })

  const currentWeekEvents = computed(() => {
    const startOfWeek = getStartOfWeek(currentDate.value)
    const endOfWeek = new Date(startOfWeek)
    endOfWeek.setDate(endOfWeek.getDate() + 7)
    
    return events.value.filter(event => {
      const eventDate = new Date(event.startDate)
      return eventDate >= startOfWeek && eventDate < endOfWeek
    })
  })

  const todayEvents = computed(() => {
    const today = currentDate.value.toDateString()
    return events.value.filter(event => {
      const eventDate = new Date(event.startDate).toDateString()
      return eventDate === today
    })
  })

  // Actions
  function getEventById(id) {
    return events.value.find(event => event.id === id)
  }

  function addEvent(event) {
    loading.value = true
    error.value = null
    
    try {
      const newEvent = {
        id: `evt_${Date.now()}`,
        description: '',
        color: '#6366f1',
        category: 'General',
        createdAt: new Date().toISOString(),
        ...event
      }
      
      dataService.addItem('calendar_events', newEvent)
      events.value.push(newEvent)
      
      return newEvent
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  function updateEvent(id, updates) {
    loading.value = true
    error.value = null
    
    try {
      const updatedEvent = dataService.updateItem('calendar_events', id, updates)
      
      const index = events.value.findIndex(event => event.id === id)
      if (index !== -1 && updatedEvent) {
        events.value[index] = updatedEvent
      }
      
      return updatedEvent
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  function deleteEvent(id) {
    loading.value = true
    error.value = null
    
    try {
      dataService.deleteItem('calendar_events', id)
      events.value = events.value.filter(event => event.id !== id)
      return true
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  function setView(view) {
    currentView.value = view
  }

  function setDate(date) {
    currentDate.value = date
  }

  function nextPeriod() {
    const newDate = new Date(currentDate.value)
    
    if (currentView.value === 'month') {
      newDate.setMonth(newDate.getMonth() + 1)
    } else if (currentView.value === 'week') {
      newDate.setDate(newDate.getDate() + 7)
    } else {
      newDate.setDate(newDate.getDate() + 1)
    }
    
    currentDate.value = newDate
  }

  function previousPeriod() {
    const newDate = new Date(currentDate.value)
    
    if (currentView.value === 'month') {
      newDate.setMonth(newDate.getMonth() - 1)
    } else if (currentView.value === 'week') {
      newDate.setDate(newDate.getDate() - 7)
    } else {
      newDate.setDate(newDate.getDate() - 1)
    }
    
    currentDate.value = newDate
  }

  function goToToday() {
    currentDate.value = new Date()
  }

  function getEventsForDate(date) {
    const dateString = date.toDateString()
    return events.value.filter(event => {
      const eventDate = new Date(event.startDate).toDateString()
      return eventDate === dateString
    })
  }

  function getStartOfWeek(date) {
    const d = new Date(date)
    const day = d.getDay()
    const diff = d.getDate() - day
    return new Date(d.setDate(diff))
  }

  return {
    events,
    loading,
    error,
    currentView,
    currentDate,
    currentMonthEvents,
    currentWeekEvents,
    todayEvents,
    getEventById,
    addEvent,
    updateEvent,
    deleteEvent,
    setView,
    setDate,
    nextPeriod,
    previousPeriod,
    goToToday,
    getEventsForDate,
    getStartOfWeek
  }
})