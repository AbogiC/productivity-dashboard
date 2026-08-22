import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { dataService } from '../services/dataService'

export const useReflectionStore = defineStore('reflections', () => {
  const reflections = ref(dataService.getCollection('reflections'))
  const loading = ref(false)
  const error = ref(null)

  // Getters
  const hasTodayReflection = computed(() => {
    const today = new Date().toDateString()
    return reflections.value.some(reflection => {
      return new Date(reflection.date).toDateString() === today
    })
  })

  const todayReflection = computed(() => {
    const today = new Date().toDateString()
    return reflections.value.find(reflection => {
      return new Date(reflection.date).toDateString() === today
    })
  })

  const reflectionHistory = computed(() => {
    return [...reflections.value]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
  })

  const moodStats = computed(() => {
    const stats = {
      '😄 Excellent': 0,
      '🙂 Good': 0,
      '😐 Okay': 0,
      '😔 Difficult': 0,
      '😞 Very difficult': 0
    }
    
    reflections.value.forEach(reflection => {
      if (reflection.mood && stats[reflection.mood] !== undefined) {
        stats[reflection.mood]++
      }
    })
    
    return stats
  })

  const streakDays = computed(() => {
    let streak = 0
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    
    for (let i = 0; i < reflections.value.length; i++) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)
      const dateString = date.toDateString()
      
      const hasReflection = reflections.value.some(reflection => {
        return new Date(reflection.date).toDateString() === dateString
      })
      
      if (hasReflection) {
        streak++
      } else if (i > 0) {
        break
      }
    }
    
    return streak
  })

  // Actions
  function getReflectionById(id) {
    return reflections.value.find(reflection => reflection.id === id)
  }

  function addReflection(reflection) {
    loading.value = true
    error.value = null
    
    try {
      const newReflection = {
        id: `refl_${Date.now()}`,
        date: new Date().toISOString(),
        mood: '🙂 Good',
        highlights: '',
        challenges: '',
        achievements: '',
        gratitude: '',
        lessons: '',
        tomorrowGoals: '',
        notes: '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        ...reflection
      }
      
      dataService.addItem('reflections', newReflection)
      reflections.value.push(newReflection)
      
      return newReflection
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  function updateReflection(id, updates) {
    loading.value = true
    error.value = null
    
    try {
      const updatedReflection = dataService.updateItem('reflections', id, {
        ...updates,
        updatedAt: new Date().toISOString()
      })
      
      const index = reflections.value.findIndex(reflection => reflection.id === id)
      if (index !== -1 && updatedReflection) {
        reflections.value[index] = updatedReflection
      }
      
      return updatedReflection
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  function deleteReflection(id) {
    loading.value = true
    error.value = null
    
    try {
      dataService.deleteItem('reflections', id)
      reflections.value = reflections.value.filter(reflection => reflection.id !== id)
      return true
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  function getReflectionsByMonth(year, month) {
    return reflections.value.filter(reflection => {
      const date = new Date(reflection.date)
      return date.getFullYear() === year && date.getMonth() === month
    })
  }

  return {
    reflections,
    loading,
    error,
    hasTodayReflection,
    todayReflection,
    reflectionHistory,
    moodStats,
    streakDays,
    getReflectionById,
    addReflection,
    updateReflection,
    deleteReflection,
    getReflectionsByMonth
  }
})