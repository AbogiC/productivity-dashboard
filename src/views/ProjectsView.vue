<template>
  <div class="projects-view">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h1 class="h3 mb-0">Projects</h1>
      <button class="btn app-btn app-btn-primary" @click="openAddProjectModal">
        <i class="bi bi-folder-plus me-2"></i>New Project
      </button>
    </div>

    <!-- Filters -->
    <div class="app-card mb-4">
      <div class="row g-3">
        <div class="col-md-4">
          <label class="form-label small">Search</label>
          <input 
            v-model="filters.search" 
            type="text" 
            class="form-control app-input" 
            placeholder="Search projects..."
          >
        </div>
        <div class="col-md-3">
          <label class="form-label small">Status</label>
          <select v-model="filters.status" class="form-select app-input">
            <option value="All">All Statuses</option>
            <option value="Planning">Planning</option>
            <option value="Active">Active</option>
            <option value="On Hold">On Hold</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
        <div class="col-md-2">
          <label class="form-label small">Priority</label>
          <select v-model="filters.priority" class="form-select app-input">
            <option value="All">All</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>
        <div class="col-md-3">
          <label class="form-label small">Sort By</label>
          <select v-model="filters.sortBy" class="form-select app-input">
            <option value="updatedAt">Last Updated</option>
            <option value="name">Name</option>
            <option value="deadline">Deadline</option>
            <option value="progress">Progress</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Projects Grid -->
    <div v-if="filteredProjects.length === 0">
      <EmptyState 
        icon="bi-folder"
        title="No projects found"
        description="Start by creating your first project"
        action-text="New Project"
        action-icon="bi-folder-plus"
        @action="openAddProjectModal"
      />
    </div>

    <div v-else class="row g-4">
      <div v-for="project in filteredProjects" :key="project.id" class="col-md-6 col-lg-4">
        <div class="app-card project-card h-100">
          <div class="d-flex justify-content-between align-items-start mb-3">
            <div>
              <RouterLink :to="`/projects/${project.id}`" class="text-decoration-none">
                <h3 class="h6 fw-bold mb-1">{{ project.name }}</h3>
              </RouterLink>
              <span :class="`badge app-badge status-${project.status.toLowerCase().replace(' ', '-')}`">
                {{ project.status }}
              </span>
            </div>
            <div class="dropdown">
              <button class="btn btn-sm btn-link" data-bs-toggle="dropdown">
                <i class="bi bi-three-dots-vertical"></i>
              </button>
              <ul class="dropdown-menu dropdown-menu-end">
                <li>
                  <button class="dropdown-item" @click="editProject(project)">
                    <i class="bi bi-pencil me-2"></i>Edit
                  </button>
                </li>
                <li>
                  <button class="dropdown-item" @click="confirmDelete(project)">
                    <i class="bi bi-trash me-2"></i>Delete
                  </button>
                </li>
              </ul>
            </div>
          </div>
          
          <p class="small text-muted mb-3">{{ project.description }}</p>
          
          <div class="mb-3">
            <div class="d-flex justify-content-between align-items-center mb-1">
              <span class="small">Progress</span>
              <span class="small fw-semibold">{{ project.progress }}%</span>
            </div>
            <div class="progress" style="height: 8px;">
              <div 
                class="progress-bar" 
                :style="{ width: `${project.progress}%` }"
                :class="getProgressClass(project.progress)"
              ></div>
            </div>
          </div>
          
          <div class="d-flex justify-content-between align-items-center mb-3">
            <div class="small text-muted">
              <i class="bi bi-calendar me-1"></i>
              {{ formatDate(project.deadline) }}
            </div>
            <div class="small text-muted">
              <i class="bi bi-list-check me-1"></i>
              {{ project.tasks?.length || 0 }} tasks
            </div>
          </div>
          
          <div class="d-flex flex-wrap gap-2">
            <span v-for="tag in project.tags" :key="tag" class="badge bg-secondary">{{ tag }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Add/Edit Project Modal -->
    <div class="modal fade" id="projectModal" tabindex="-1">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">{{ editingProject ? 'Edit Project' : 'New Project' }}</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="saveProject">
              <div class="mb-3">
                <label class="form-label">Name *</label>
                <input v-model="projectForm.name" type="text" class="form-control app-input" required>
              </div>
              <div class="mb-3">
                <label class="form-label">Description</label>
                <textarea v-model="projectForm.description" class="form-control app-input" rows="3"></textarea>
              </div>
              <div class="row">
                <div class="col-md-6 mb-3">
                  <label class="form-label">Status</label>
                  <select v-model="projectForm.status" class="form-select app-input">
                    <option value="Planning">Planning</option>
                    <option value="Active">Active</option>
                    <option value="On Hold">On Hold</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
                <div class="col-md-6 mb-3">
                  <label class="form-label">Priority</label>
                  <select v-model="projectForm.priority" class="form-select app-input">
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>
              <div class="row">
                <div class="col-md-6 mb-3">
                  <label class="form-label">Start Date</label>
                  <input v-model="projectForm.startDate" type="date" class="form-control app-input">
                </div>
                <div class="col-md-6 mb-3">
                  <label class="form-label">Deadline</label>
                  <input v-model="projectForm.deadline" type="date" class="form-control app-input">
                </div>
              </div>
              <div class="mb-3">
                <label class="form-label">Tags</label>
                <input v-model="tagInput" type="text" class="form-control app-input" 
                       placeholder="Add tags (comma separated)"
                       @keydown.enter.prevent="addTag">
                <div v-if="projectForm.tags.length" class="mt-2 d-flex flex-wrap gap-2">
                  <span v-for="tag in projectForm.tags" :key="tag" class="badge bg-primary">
                    {{ tag }}
                    <button type="button" class="btn-close btn-close-white ms-2" 
                            style="font-size: 0.5rem;" @click="removeTag(tag)"></button>
                  </span>
                </div>
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
            <button type="button" class="btn app-btn app-btn-primary" @click="saveProject">
              {{ editingProject ? 'Update Project' : 'Create Project' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <ConfirmModal 
      modal-id="deleteProjectModal"
      title="Delete Project"
      :message="`Are you sure you want to delete "${projectToDelete?.name}"? This will also delete all associated tasks.`"
      confirm-text="Delete"
      @confirm="deleteProject"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useProjectStore } from '../stores/projectStore'
import EmptyState from '../components/common/EmptyState.vue'
import ConfirmModal from '../components/common/ConfirmModal.vue'
import { Modal } from 'bootstrap'

const projectStore = useProjectStore()

const editingProject = ref(null)
const projectToDelete = ref(null)
const tagInput = ref('')
let projectModal = null
let deleteModal = null

const filters = ref({
  search: '',
  status: 'All',
  priority: 'All',
  sortBy: 'updatedAt'
})

const projectForm = ref({
  name: '',
  description: '',
  status: 'Planning',
  priority: 'Medium',
  startDate: '',
  deadline: '',
  tags: []
})

const filteredProjects = computed(() => {
  return projectStore.filterProjects(filters.value)
})

onMounted(() => {
  projectModal = new Modal(document.getElementById('projectModal'))
  deleteModal = new Modal(document.getElementById('deleteProjectModal'))
})

function openAddProjectModal() {
  editingProject.value = null
  projectForm.value = {
    name: '',
    description: '',
    status: 'Planning',
    priority: 'Medium',
    startDate: new Date().toISOString().split('T')[0],
    deadline: '',
    tags: []
  }
  projectModal.show()
}

function editProject(project) {
  editingProject.value = project
  projectForm.value = {
    name: project.name,
    description: project.description || '',
    status: project.status,
    priority: project.priority,
    startDate: project.startDate || '',
    deadline: project.deadline || '',
    tags: [...(project.tags || [])]
  }
  projectModal.show()
}

function saveProject() {
  if (!projectForm.value.name.trim()) return

  if (editingProject.value) {
    projectStore.updateProject(editingProject.value.id, projectForm.value)
  } else {
    projectStore.addProject(projectForm.value)
  }
  
  projectModal.hide()
}

function confirmDelete(project) {
  projectToDelete.value = project
  deleteModal.show()
}

function deleteProject() {
  if (projectToDelete.value) {
    projectStore.deleteProject(projectToDelete.value.id)
    projectToDelete.value = null
  }
}

function addTag() {
  const tag = tagInput.value.trim()
  if (tag && !projectForm.value.tags.includes(tag)) {
    projectForm.value.tags.push(tag)
  }
  tagInput.value = ''
}

function removeTag(tag) {
  projectForm.value.tags = projectForm.value.tags.filter(t => t !== tag)
}

function formatDate(date) {
  if (!date) return 'No deadline'
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })
}

function getProgressClass(progress) {
  if (progress >= 75) return 'bg-success'
  if (progress >= 40) return 'bg-info'
  return 'bg-warning'
}
</script>

<style scoped>
.status-planning {
  background: #6366f1;
  color: white;
}

.status-active {
  background: #10b981;
  color: white;
}

.status-on-hold {
  background: #f59e0b;
  color: white;
}

.status-completed {
  background: #6b7280;
  color: white;
}

.status-cancelled {
  background: #ef4444;
  color: white;
}

.project-card {
  transition: all 0.2s ease;
}

.project-card:hover {
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}
</style>