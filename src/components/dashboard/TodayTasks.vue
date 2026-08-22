<template>
  <div class="app-card">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h3 class="h6 fw-bold mb-0">TODAY'S TASKS</h3>
      <RouterLink to="/tasks" class="btn btn-sm btn-outline-primary">View All</RouterLink>
    </div>
    
    <div v-if="tasks.length === 0" class="text-center py-4">
      <i class="bi bi-check2-circle display-4 text-muted"></i>
      <p class="text-muted mt-3">No tasks for today</p>
    </div>
    
    <div v-else class="task-list">
      <div v-for="task in tasks.slice(0, 5)" :key="task.id" 
           class="d-flex align-items-center p-3 border-bottom">
        <input 
          type="checkbox" 
          class="form-check-input me-3"
          :checked="task.status === 'Completed'"
          @change="taskStore.toggleTaskStatus(task.id)"
        >
        <div class="flex-grow-1">
          <div class="fw-semibold" :class="{ 'text-decoration-line-through': task.status === 'Completed' }">
            {{ task.title }}
          </div>
          <div class="small text-muted">
            <span v-if="task.dueTime" class="me-2">
              <i class="bi bi-clock me-1"></i>{{ task.dueTime }}
            </span>
            <span v-if="task.projectId" class="me-2">
              <i class="bi bi-folder me-1"></i>{{ getProjectName(task.projectId) }}
            </span>
          </div>
        </div>
        <span :class="`badge app-badge priority-${task.priority.toLowerCase()}`">
          {{ task.priority }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useTaskStore } from '../../stores/taskStore'
import { useProjectStore } from '../../stores/projectStore'

const taskStore = useTaskStore()
const projectStore = useProjectStore()

const tasks = computed(() => taskStore.todayTasks)

function getProjectName(projectId) {
  const project = projectStore.getProjectById(projectId)
  return project ? project.name : ''
}
</script>

<style scoped>
.priority-high {
  background: #ef4444;
  color: white;
}

.priority-medium {
  background: #f59e0b;
  color: white;
}

.priority-low {
  background: #10b981;
  color: white;
}

.priority-urgent {
  background: #dc2626;
  color: white;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
}
</style>