<template>
  <div class="app-card">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h3 class="h6 fw-bold mb-0">ACTIVE PROJECTS</h3>
      <RouterLink to="/projects" class="btn btn-sm btn-outline-primary">View All</RouterLink>
    </div>
    
    <div v-if="projects.length === 0" class="text-center py-4">
      <i class="bi bi-folder display-4 text-muted"></i>
      <p class="text-muted mt-3">No active projects</p>
    </div>
    
    <div v-else class="row g-3">
      <div v-for="project in projects.slice(0, 3)" :key="project.id" class="col-md-4">
        <div class="project-card p-3 border rounded h-100">
          <RouterLink :to="`/projects/${project.id}`" class="text-decoration-none">
            <h4 class="h6 fw-bold mb-2">{{ project.name }}</h4>
          </RouterLink>
          <p class="small text-muted mb-3">{{ project.description }}</p>
          
          <div class="progress mb-2" style="height: 8px;">
            <div 
              class="progress-bar" 
              :style="{ width: `${project.progress}%` }"
              :class="getProgressClass(project.progress)"
            ></div>
          </div>
          
          <div class="d-flex justify-content-between align-items-center">
            <span class="small text-muted">{{ project.progress }}%</span>
            <span class="small text-muted">
              <i class="bi bi-calendar me-1"></i>
              {{ formatDate(project.deadline) }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useProjectStore } from '../../stores/projectStore'

const projectStore = useProjectStore()

const projects = computed(() => projectStore.activeProjects)

function formatDate(date) {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric'
  })
}

function getProgressClass(progress) {
  if (progress >= 75) return 'bg-success'
  if (progress >= 40) return 'bg-info'
  return 'bg-warning'
}
</script>