import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { dataService } from '../services/dataService'

export const useProjectStore = defineStore('projects', () => {
  const projects = ref(dataService.getCollection('projects'))
  const loading = ref(false)
  const error = ref(null)

  // Getters
  const activeProjects = computed(() => 
    projects.value.filter(project => project.status === 'Active')
  )

  const planningProjects = computed(() => 
    projects.value.filter(project => project.status === 'Planning')
  )

  const completedProjects = computed(() => 
    projects.value.filter(project => project.status === 'Completed')
  )

  // Actions
  function getProjectById(id) {
    return projects.value.find(project => project.id === id)
  }

  function addProject(project) {
    loading.value = true
    error.value = null
    
    try {
      const newProject = {
        id: `proj_${Date.now()}`,
        description: '',
        status: 'Planning',
        priority: 'Medium',
        progress: 0,
        tasks: [],
        tags: [],
        startDate: new Date().toISOString().split('T')[0],
        deadline: '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        ...project
      }
      
      dataService.addItem('projects', newProject)
      projects.value.push(newProject)
      
      return newProject
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  function updateProject(id, updates) {
    loading.value = true
    error.value = null
    
    try {
      const updatedProject = dataService.updateItem('projects', id, {
        ...updates,
        updatedAt: new Date().toISOString()
      })
      
      const index = projects.value.findIndex(project => project.id === id)
      if (index !== -1 && updatedProject) {
        projects.value[index] = updatedProject
      }
      
      return updatedProject
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  function deleteProject(id) {
    loading.value = true
    error.value = null
    
    try {
      dataService.deleteItem('projects', id)
      projects.value = projects.value.filter(project => project.id !== id)
      
      // Also delete tasks associated with this project
      const taskStore = useTaskStore()
      const projectTasks = taskStore.getTasksByProject(id)
      projectTasks.forEach(task => taskStore.deleteTask(task.id))
      
      return true
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  function addTaskToProject(projectId, task) {
    const project = getProjectById(projectId)
    if (project) {
      const updatedTasks = [...(project.tasks || []), task]
      updateProject(projectId, { tasks: updatedTasks })
      updateProjectProgress(projectId)
    }
  }

  function updateTaskInProject(projectId, taskId, updatedTask) {
    const project = getProjectById(projectId)
    if (project && project.tasks) {
      const updatedTasks = project.tasks.map(task => 
        task.id === taskId ? updatedTask : task
      )
      updateProject(projectId, { tasks: updatedTasks })
      updateProjectProgress(projectId)
    }
  }

  function removeTaskFromProject(projectId, taskId) {
    const project = getProjectById(projectId)
    if (project && project.tasks) {
      const updatedTasks = project.tasks.filter(task => task.id !== taskId)
      updateProject(projectId, { tasks: updatedTasks })
      updateProjectProgress(projectId)
    }
  }

  function updateProjectProgress(projectId) {
    const project = getProjectById(projectId)
    if (project && project.tasks && project.tasks.length > 0) {
      const completedTasks = project.tasks.filter(task => task.status === 'Completed').length
      const progress = Math.round((completedTasks / project.tasks.length) * 100)
      updateProject(projectId, { progress })
    }
  }

  function filterProjects({ status, priority, search, sortBy = 'updatedAt' }) {
    let filtered = [...projects.value]
    
    if (status && status !== 'All') {
      filtered = filtered.filter(project => project.status === status)
    }
    
    if (priority && priority !== 'All') {
      filtered = filtered.filter(project => project.priority === priority)
    }
    
    if (search) {
      const searchLower = search.toLowerCase()
      filtered = filtered.filter(project => 
        project.name.toLowerCase().includes(searchLower) ||
        (project.description && project.description.toLowerCase().includes(searchLower))
      )
    }
    
    // Sorting
    switch (sortBy) {
      case 'name':
        filtered.sort((a, b) => a.name.localeCompare(b.name))
        break
      case 'deadline':
        filtered.sort((a, b) => {
          if (!a.deadline && !b.deadline) return 0
          if (!a.deadline) return 1
          if (!b.deadline) return -1
          return new Date(a.deadline) - new Date(b.deadline)
        })
        break
      case 'progress':
        filtered.sort((a, b) => b.progress - a.progress)
        break
      default: // updatedAt
        filtered.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    }
    
    return filtered
  }

  return {
    projects,
    loading,
    error,
    activeProjects,
    planningProjects,
    completedProjects,
    getProjectById,
    addProject,
    updateProject,
    deleteProject,
    addTaskToProject,
    updateTaskInProject,
    removeTaskFromProject,
    updateProjectProgress,
    filterProjects
  }
})

// Import at the top to avoid circular dependency
import { useTaskStore } from './taskStore'