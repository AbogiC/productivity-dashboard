<template>
  <div class="tasks-view">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h1 class="h3 mb-0">Tasks</h1>
      <button class="btn app-btn app-btn-primary" @click="showAddTask = true">
        <i class="bi bi-plus-circle me-2"></i>New Task
      </button>
    </div>

    <!-- Filters -->
    <div class="app-card mb-4">
      <div class="row g-3">
        <div class="col-md-3">
          <label class="form-label small">Search</label>
          <input 
            v-model="filters.search" 
            type="text" 
            class="form-control app-input" 
            placeholder="Search tasks..."
          >
        </div>
        <div class="col-md-2">
          <label class="form-label small">Status</label>
          <select v-model="filters.status" class="form-select app-input">
            <option value="All">All</option>
            <option value="Todo">Todo</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
        <div class="col-md-2">
          <label class="form-label small">Priority</label>
          <select v-model="filters.priority" class="form-select app-input">
            <option value="All">All</option>
            <option value="Urgent">Urgent</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>
        <div class="col-md-3">
          <label class="form-label small">Project</label>
          <select v-model="filters.projectId" class="form-select app-input">
            <option value="All">All Projects</option>
            <option v-for="project in projectStore.projects" :key="project.id" :value="project.id">
              {{ project.name }}
            </option>
          </select>
        </div>
        <div class="col-md-2">
          <label class="form-label small">Sort By</label>
          <select v-model="filters.sortBy" class="form-select app-input">
            <option value="dueDate">Due Date</option>
            <option value="priority">Priority</option>
            <option value="createdAt">Created Date</option>
            <option value="project">Project</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Tasks List -->
    <div v-if="filteredTasks.length === 0">
      <EmptyState 
        icon="bi-check2-square"
        title="No tasks found"
        description="Create your first task to get started"
        action-text="New Task"
        action-icon="bi-plus-circle"
        @action="showAddTask = true"
      />
    </div>

    <div v-else class="row g-3">
      <div v-for="task in filteredTasks" :key="task.id" class="col-12">
        <div class="app-card task-card" :class="{ 'border-start border-4': true, 'border-success': task.status === 'Completed' }">
          <div class="d-flex align-items-start gap-3">
            <input 
              type="checkbox" 
              class="form-check-input mt-1"
              :checked="task.status === 'Completed'"
              @change="handleToggleStatus(task)"
            >
            <div class="flex-grow-1">
              <div class="d-flex justify-content-between align-items-start">
                <div>
                  <h3 class="h6 mb-1" :class="{ 'text-decoration-line-through': task.status === 'Completed' }">
                    {{ task.title }}
                  </h3>
                  <p v-if="task.description" class="small text-muted mb-2">{{ task.description }}</p>
                  <div class="d-flex flex-wrap gap-2 mb-2">
                    <span v-if="task.dueDate" class="badge bg-light text-dark">
                      <i class="bi bi-calendar me-1"></i>{{ formatDate(task.dueDate) }}
                      <span v-if="task.dueTime">
                        <i class="bi bi-clock ms-2 me-1"></i>{{ task.dueTime }}
                      </span>
                    </span>
                    <span v-if="task.projectName" class="badge bg-info">
                      <i class="bi bi-folder me-1"></i>{{ task.projectName }}
                    </span>
                    <span v-for="tag in task.tags" :key="tag" class="badge bg-secondary">{{ tag }}</span>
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
                        <button class="dropdown-item" @click="confirmDelete(task)">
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
      </div>
    </div>

    <!-- Add/Edit Task Modal -->
    <div class="modal fade" id="taskModal" tabindex="-1">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">{{ editingTask ? 'Edit Task' : 'New Task' }}</h5>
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
                    <option value="Cancelled">Cancelled</option>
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
              <div class="mb-3">
                <label class="form-label">Project</label>
                <select v-model="taskForm.projectId" class="form-select app-input">
                  <option :value="null">No Project</option>
                  <option v-for="project in projectStore.projects" :key="project.id" :value="project.id">
                    {{ project.name }}
                  </option>
                </select>
              </div>
              <div class="mb-3">
                <label class="form-label">Tags</label>
                <input v-model="tagInput" type="text" class="form-control app-input" 
                       placeholder="Add tags (comma separated)"
                       @keydown.enter.prevent="addTag">
                <div v-if="taskForm.tags.length" class="mt-2 d-flex flex-wrap gap-2">
                  <span v-for="tag in taskForm.tags" :key="tag" class="badge bg-primary">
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
            <button type="button" class="btn app-btn app-btn-primary" @click="saveTask">
              {{ editingTask ? 'Update Task' : 'Create Task' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <ConfirmModal 
      modal-id="deleteTaskModal"
      title="Delete Task"
      :message="`Are you sure you want to delete "${taskToDelete?.title}"?`"
      confirm-text="Delete"
      @confirm="deleteTask"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useTaskStore } from '../stores/taskStore'
import { useProjectStore } from '../stores/projectStore'
import EmptyState from '../components/common/EmptyState.vue'
import ConfirmModal from '../components/common/ConfirmModal.vue'
import { Modal } from 'bootstrap'

const taskStore = useTaskStore()
const projectStore = useProjectStore()

const showAddTask = ref(false)
const editingTask = ref(null)
const taskToDelete = ref(null)
const tagInput = ref('')
let taskModal = null
let deleteModal = null

const filters = ref({
  search: '',
  status: 'All',
  priority: 'All',
  projectId: 'All',
  sortBy: 'dueDate'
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

const filteredTasks = computed(() => {
  return taskStore.filterTasks(filters.value)
})

onMounted(() => {
  taskModal = new Modal(document.getElementById('taskModal'))
  deleteModal = new Modal(document.getElementById('deleteTaskModal'))
})

function openAddTaskModal() {
  editingTask.value = null
  taskForm.value = {
    title: '',
    description: '',
    status: 'Todo',
    priority: 'Medium',
    dueDate: '',
    dueTime: '',
    projectId: null,
    tags: []
  }
  taskModal.show()
}

function editTask(task) {
  editingTask.value = task
  taskForm.value = {
    title: task.title,
    description: task.description || '',
    status: task.status,
    priority: task.priority,
    dueDate: task.dueDate || '',
    dueTime: task.dueTime || '',
    projectId: task.projectId || null,
    tags: [...(task.tags || [])]
  }
  taskModal.show()
}

function saveTask() {
  if (!taskForm.value.title.trim()) return

  if (editingTask.value) {
    taskStore.updateTask(editingTask.value.id, taskForm.value)
  } else {
    taskStore.addTask(taskForm.value)
  }
  
  taskModal.hide()
}

function handleToggleStatus(task) {
  taskStore.toggleTaskStatus(task.id)
}

function confirmDelete(task) {
  taskToDelete.value = task
  deleteModal.show()
}

function deleteTask() {
  if (taskToDelete.value) {
    taskStore.deleteTask(taskToDelete.value.id)
    taskToDelete.value = null
  }
}

function addTag() {
  const tag = tagInput.value.trim()
  if (tag && !taskForm.value.tags.includes(tag)) {
    taskForm.value.tags.push(tag)
  }
  tagInput.value = ''
}

function removeTag(tag) {
  taskForm.value.tags = taskForm.value.tags.filter(t => t !== tag)
}

function formatDate(date) {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })
}

// Watch for showAddTask changes
watch(showAddTask, (value) => {
  if (value) {
    openAddTaskModal()
    showAddTask.value = false
  }
})
</script>

<style scoped>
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

.task-card {
  transition: all 0.2s ease;
}

.task-card:hover {
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  transform: translateY(-1px);
}
</style>