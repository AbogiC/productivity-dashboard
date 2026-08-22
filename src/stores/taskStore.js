import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { dataService } from '../services/dataService'

export const useTaskStore = defineStore('tasks', () => {
  const tasks = ref(dataService.getCollection('tasks'))
  const loading = ref(false)
  const error = ref(null)

  // Getters
  const todayTasks = computed(() => {
    const today = new Date().toDateString()
    return tasks.value.filter(task => {
      if (task.status === 'Cancelled') return false
      const taskDate = task.dueDate ? new Date(task.dueDate).toDateString() : null
      return taskDate === today || (!task.dueDate && task.status !== 'Completed')
    })
  })

  const pendingTasks = computed(() => 
    tasks.value.filter(task => task.status !== 'Completed' && task.status !== 'Cancelled')
  )

  const completedTasks = computed(() => 
    tasks.value.filter(task => task.status === 'Completed')
  )

  const overdueTasks = computed(() => {
    const now = new Date()
    return tasks.value.filter(task => {
      if (task.status === 'Completed' || task.status === 'Cancelled') return false
      if (!task.dueDate) return false
      const dueDate = new Date(task.dueDate)
      return dueDate < now
    })
  })

  // Actions
  function getTaskById(id) {
    return tasks.value.find(task => task.id === id)
  }

  function getTasksByProject(projectId) {
    return tasks.value.filter(task => task.projectId === projectId)
  }

  function addTask(task) {
    loading.value = true
    error.value = null
    
    try {
      const newTask = {
        id: `task_${Date.now()}`,
        description: '',
        status: 'Todo',
        priority: 'Medium',
        tags: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        completedAt: null,
        projectId: null,
        ...task
      }
      
      dataService.addItem('tasks', newTask)
      tasks.value.push(newTask)
      
      // If task belongs to a project, update project tasks
      if (newTask.projectId) {
        const projectStore = useProjectStore()
        projectStore.addTaskToProject(newTask.projectId, newTask)
      }
      
      return newTask
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  function updateTask(id, updates) {
    loading.value = true
    error.value = null
    
    try {
      const updatedTask = dataService.updateItem('tasks', id, {
        ...updates,
        updatedAt: new Date().toISOString()
      })
      
      const index = tasks.value.findIndex(task => task.id === id)
      if (index !== -1 && updatedTask) {
        tasks.value[index] = updatedTask
        
        // If task belongs to a project, update project tasks
        if (updatedTask.projectId) {
          const projectStore = useProjectStore()
          projectStore.updateTaskInProject(updatedTask.projectId, id, updatedTask)
        }
      }
      
      return updatedTask
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  function deleteTask(id) {
    loading.value = true
    error.value = null
    
    try {
      const task = getTaskById(id)
      dataService.deleteItem('tasks', id)
      tasks.value = tasks.value.filter(task => task.id !== id)
      
      // If task belongs to a project, remove from project
      if (task && task.projectId) {
        const projectStore = useProjectStore()
        projectStore.removeTaskFromProject(task.projectId, id)
      }
      
      return true
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  function toggleTaskStatus(id) {
    const task = getTaskById(id)
    if (task) {
      const newStatus = task.status === 'Completed' ? 'Todo' : 'Completed'
      updateTask(id, { 
        status: newStatus,
        completedAt: newStatus === 'Completed' ? new Date().toISOString() : null
      })
    }
  }

  function setTaskStatus(id, status) {
    updateTask(id, { 
      status,
      completedAt: status === 'Completed' ? new Date().toISOString() : null
    })
  }

  function filterTasks({ status, priority, projectId, search, sortBy = 'dueDate' }) {
    let filtered = [...tasks.value]
    
    if (status && status !== 'All') {
      filtered = filtered.filter(task => task.status === status)
    }
    
    if (priority && priority !== 'All') {
      filtered = filtered.filter(task => task.priority === priority)
    }
    
    if (projectId && projectId !== 'All') {
      filtered = filtered.filter(task => task.projectId === projectId)
    }
    
    if (search) {
      const searchLower = search.toLowerCase()
      filtered = filtered.filter(task => 
        task.title.toLowerCase().includes(searchLower) ||
        (task.description && task.description.toLowerCase().includes(searchLower))
      )
    }
    
    // Sorting
    switch (sortBy) {
      case 'priority':
        const priorityOrder = { Urgent: 0, High: 1, Medium: 2, Low: 3 }
        filtered.sort((a, b) => (priorityOrder[a.priority] || 2) - (priorityOrder[b.priority] || 2))
        break
      case 'createdAt':
        filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        break
      case 'project':
        filtered.sort((a, b) => (a.projectName || '').localeCompare(b.projectName || ''))
        break
      default: // dueDate
        filtered.sort((a, b) => {
          if (!a.dueDate && !b.dueDate) return 0
          if (!a.dueDate) return 1
          if (!b.dueDate) return -1
          return new Date(a.dueDate) - new Date(b.dueDate)
        })
    }
    
    return filtered
  }

  return {
    tasks,
    loading,
    error,
    todayTasks,
    pendingTasks,
    completedTasks,
    overdueTasks,
    getTaskById,
    getTasksByProject,
    addTask,
    updateTask,
    deleteTask,
    toggleTaskStatus,
    setTaskStatus,
    filterTasks
  }
})

// Import at the top to avoid circular dependency
import { useProjectStore } from './projectStore'