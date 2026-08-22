<template>
  <div class="project-detail-view">
    <div v-if="!project" class="text-center py-5">
      <i class="bi bi-folder-x display-1 text-muted"></i>
      <h3 class="h5 mt-3">Project not found</h3>
      <RouterLink to="/projects" class="btn btn-primary mt-3">Back to Projects</RouterLink>
    </div>

    <div v-else>
      <!-- Project Header -->
      <div class="d-flex justify-content-between align-items-start mb-4">
        <div>
          <div class="d-flex align-items-center gap-3 mb-2">
            <h1 class="h3 mb-0">{{ project.name }}</h1>
            <span :class="`badge app-badge status-${project.status.toLowerCase().replace(' ', '-')}`">
              {{ project.status }}
            </span>
          </div>
          <p class="text-muted">{{ project.description }}</p>
        </div>
        <div class="d-flex gap-2">
          <button class="btn btn-outline-primary" @click="editProject">
            <i class="bi bi-pencil me-2"></i>Edit
          </button>
          <button class="btn btn-outline-danger" @click="confirmDelete">
            <i class="bi bi-trash me-2"></i>Delete
          </button>
        </div>
      </div>

      <!-- Project Info -->
      <div class="row g-4 mb-4">
        <div class="col-md-8">
          <div class="app-card">
            <h3 class="h6 fw-bold mb-3">PROGRESS</h3>
            <div class="d-flex justify-content-between align-items-center mb-2">
              <span>Overall Progress</span>
              <span class="fw-semibold">{{ project.progress }}%</span>
            </div>
            <div class="progress mb-4" style="height: 10px;">
              <div 
                class="progress-bar" 
                :style="{ width: `${project.progress}%` }"
                :class="getProgressClass(project.progress)"
              ></div>
            </div>
            
            <div class="row text-center">
              <div class="col-4">
                <div class="h4 mb-1">{{ projectTasks.length }}</div>
                <div class="small text-muted">Total Tasks</div>
              </div>
              <div class="col-4">
                <div class="h4 mb-1">{{ completedTasksCount }}</div>
                <div class="small text-muted">Completed</div>
              </div>
              <div class="col-4">
                <div class="h4 mb-1">{{ pendingTasksCount }}</div>
                <div class="small text-muted">Pending</div>
              </div>
            </div>
          </div>
        </div>
        
        <div class="col-md-4">
          <div class="app-card">
            <h3 class="h6 fw-bold mb-3">DETAILS</h3>
            <div class="mb-2">
              <small class="text-muted">Priority</small>
              <div>
                <span :class="`badge app-badge priority-${project.priority.toLowerCase()}`">
                  {{ project.priority }}
                </span>
              </div>
            </div>
            <div class="mb-2">
              <small class="text-muted">Start Date</small>
              <div>{{ formatDate(project.startDate) }}</div>
            </div>
            <div class="mb-2">
              <small class="text-muted">Deadline</small>
              <div>{{ formatDate(project.deadline) }}</div>
            </div>
            <div v-if="project.tags?.length">
              <small class="text-muted">Tags</small>
              <div class="d-flex flex-wrap gap-2 mt-1">
                <span v-for="tag in project.tags" :key="tag" class="badge bg-secondary">{{ tag }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Tasks Section -->
      <div class="app-card">
        <div class="d-flex justify-content-between align-items-center mb-4">
          <h3 class="h6 fw-bold mb-0">TASKS</h3>
          <button class="btn btn-sm app-btn app-btn-primary" @click="openAddTask">
            <i class="bi bi-plus-circle me-2"></i>Add Task
          </button>
        </div>

        <div v-if="projectTasks.length === 0">
          <EmptyState 
            icon="bi-check2-square"
            title="No tasks yet"
            description="Add tasks to this project to track progress"
            action-text="Add Task"
            action-icon="bi-plus-circle"
            @action="openAddTask"
          />
        </div>

        <div v-else>
          <div v-for="task in projectTasks" :key="task.id" 
               class="d-flex align-items-center p-3 border-bottom">
            <input 
              type="checkbox" 
              class="form-check-input me-3"
              :checked="task.status === 'Completed'"
              @change="toggleTask(task)"
            >
            <div class="flex-grow-1">
              <div class="fw-semibold" :class="{ 'text-decoration-line-through': task.status === 'Completed' }">
                {{ task.title }}
              </div>
              <div class="small text-muted">
                <span v-if="task.dueDate" class="me-2">
                  <i class="bi bi-calendar me-1"></i>{{ formatDate(task.dueDate) }}
                </span>
                <span v-if="task.priority" class="me-2">
                  <i class="bi bi-flag me-1"></i>{{ task.priority }}
                </span>
              </div>
            </div>
            <div class="d-flex gap-2">
              <span :class="`badge app-badge priority-${task.priority.toLowerCase()}`">
                {{ task.priority }}
              </span>
              <div class="dropdown">
                <button class="btn btn-sm btn-link" data-bs-toggle="dropdown">
                  <i class="bi bi-three-dots-vertical"></i>
                </button>
                <ul class="dropdown-menu dropdown-menu-end">
                  <li>
                    <button class="dropdown-item" @click="editTask(task)">
                      <i class="bi bi-pencil me-2"></i>Edit
                    </button>
                  </li>
                  <li>
                    <button class="dropdown-item" @click="confirmDeleteTask(task)">
                      <i class="bi bi-trash me-2"></i>Delete
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Edit Project Modal -->
    <div class="modal fade" id="editProjectModal" tabindex="-1">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Edit Project</h5>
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
            </form>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
            <button type="button" class="btn app-btn app-btn-primary" @click="saveProject">
              Update Project
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Task Modal -->
    <div class="modal fade" id="taskModal" tabindex="-1">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">{{ editingTaskItem ? 'Edit Task' : 'Add Task' }}</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="saveTask">
              <div class="mb-3">
                <label class="form-label">Title *</label>
                <input v-model="taskForm.title" type="text" class="form-control app-input" required>
              </div>
              <div class="mb-3">
                <label class="form-label">Description</label>
                <textarea v-model="taskForm.description" class="form-control app-input" rows="3"></textarea>
              </div>
              <div class="row">
                <div class="col-md-6 mb-3">
                  <label class="form-label">Status</label>
                  <select v-model="taskForm.status" class="form-select app-input">
                    <option value="Todo">Todo</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
                <div class="col-md-6 mb-3">
                  <label class="form-label">Priority</label>
                  <select v-model="taskForm.priority" class="form-select app-input">
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </div>
              </div>
              <div class="row">
                <div class="col-md-6 mb-3">
                  <label class="form-label">Due Date</label>
                  <input v-model="taskForm.dueDate" type="date" class="form-control app-input">
                </div>
                <div class="col-md-6 mb-3">
                  <label class="form-label">Due Time</label>
                  <input v-model="taskForm.dueTime" type="time" class="form-control app-input">
                </div>
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
            <button type="button" class="btn app-btn app-btn-primary" @click="saveTask">
              {{ editingTaskItem ? 'Update Task' : 'Add Task' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Delete Confirmations -->
    <ConfirmModal 
      modal-id="deleteProjectModal"
      title="Delete Project"
      :message="`Are you sure you want to delete "${project?.name}"?`"
      confirm-text="Delete"
      @confirm="deleteProject"
    />
    
    <ConfirmModal 
      modal-id="deleteTaskModal"
      title="Delete Task"
      :message="`Are you sure you want to delete this task?`"
      confirm-text="Delete"
      @confirm="deleteTask"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useProjectStore } from '../stores/projectStore'
import { useTaskStore } from '../stores/taskStore'
import EmptyState from '../components/common/EmptyState.vue'
import ConfirmModal from '../components/common/ConfirmModal.vue'
import { Modal } from 'bootstrap'

const route = useRoute()
const router = useRouter()
const projectStore = useProjectStore()
const taskStore = useTaskStore()

const editingTaskItem = ref(null)
const taskToDelete = ref(null)
let editProjectModal = null
let taskModal = null
let deleteProjectModal = null
let deleteTaskModal = null

const project = computed(() => {
  return projectStore.getProjectById(route.params.id)
})

const projectTasks = computed(() => {
  if (!project.value) return []
  return taskStore.getTasksByProject(project.value.id)
})

const completedTasksCount = computed(() => {
  return projectTasks.value.filter(task => task.status === 'Completed').length
})

const pendingTasksCount = computed(() => {
  return projectTasks.value.filter(task => task.status !== 'Completed').length
})

const projectForm = ref({
  name: '',
  description: '',
  status: '',
  priority: '',
  startDate: '',
  deadline: '',
  tags: []
})

const taskForm = ref({
  title: '',
  description: '',
  status: 'Todo',
  priority: 'Medium',
  dueDate: '',
  dueTime: '',
  projectId: null,
  tags: []
})

onMounted(() => {
  editProjectModal = new Modal(document.getElementById('editProjectModal'))
  taskModal = new Modal(document.getElementById('taskModal'))
  deleteProjectModal = new Modal(document.getElementById('deleteProjectModal'))
  deleteTaskModal = new Modal(document.getElementById('deleteTaskModal'))
})

function editProject() {
  if (project.value) {
    projectForm.value = {
      name: project.value.name,
      description: project.value.description || '',
      status: project.value.status,
      priority: project.value.priority,
      startDate: project.value.startDate || '',
      deadline: project.value.deadline || '',
      tags: [...(project.value.tags || [])]
    }
    editProjectModal.show()
  }
}

function saveProject() {
  if (!projectForm.value.name.trim() || !project.value) return
  projectStore.updateProject(project.value.id, projectForm.value)
  editProjectModal.hide()
}

function confirmDelete() {
  deleteProjectModal.show()
}

function deleteProject() {
  if (project.value) {
    projectStore.deleteProject(project.value.id)
    router.push('/projects')
  }
}

function openAddTask() {
  editingTaskItem.value = null
  taskForm.value = {
    title: '',
    description: '',
    status: 'Todo',
    priority: 'Medium',
    dueDate: '',
    dueTime: '',
    projectId: project.value?.id || null,
    tags: []
  }
  taskModal.show()
}

function editTask(task) {
  editingTaskItem.value = task
  taskForm.value = {
    title: task.title,
    description: task.description || '',
    status: task.status,
    priority: task.priority,
    dueDate: task.dueDate || '',
    dueTime: task.dueTime || '',
    projectId: task.projectId || project.value?.id || null,
    tags: [...(task.tags || [])]
  }
  taskModal.show()
}

function saveTask() {
  if (!taskForm.value.title.trim()) return

  if (editingTaskItem.value) {
    taskStore.updateTask(editingTaskItem.value.id, taskForm.value)
  } else {
    taskStore.addTask(taskForm.value)
  }
  
  taskModal.hide()
  updateProjectProgress()
}

function toggleTask(task) {
  taskStore.toggleTaskStatus(task.id)
  updateProjectProgress()
}

function confirmDeleteTask(task) {
  taskToDelete.value = task
  deleteTaskModal.show()
}

function deleteTask() {
  if (taskToDelete.value) {
    taskStore.deleteTask(taskToDelete.value.id)
    taskToDelete.value = null
    updateProjectProgress()
  }
}

function updateProjectProgress() {
  if (project.value) {
    projectStore.updateProjectProgress(project.value.id)
  }
}

function formatDate(date) {
  if (!date) return 'Not set'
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

.priority-urgent {
  background: #dc2626;
  color: white;
}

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
</style>