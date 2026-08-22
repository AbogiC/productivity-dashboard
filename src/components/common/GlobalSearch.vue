<template>
  <div class="global-search">
    <div class="search-trigger" @click="openSearch">
      <i class="bi bi-search me-2"></i>
      <span class="text-muted">Search...</span>
      <kbd class="ms-auto bg-light text-dark px-2 rounded">Ctrl+K</kbd>
    </div>

    <!-- Search Modal -->
    <div class="modal fade" id="globalSearchModal" tabindex="-1">
      <div class="modal-dialog modal-dialog-centered modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <div class="input-group">
              <span class="input-group-text bg-transparent border-0">
                <i class="bi bi-search"></i>
              </span>
              <input 
                ref="searchInput"
                v-model="searchTerm"
                type="text" 
                class="form-control border-0 shadow-none" 
                placeholder="Search tasks, projects, notes, reminders..."
                @input="performSearch"
                @keydown.esc="closeSearch"
              >
            </div>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          
          <div class="modal-body" style="max-height: 500px; overflow-y: auto;">
            <!-- Search Results -->
            <div v-if="searchTerm.length > 0">
              <!-- Tasks Results -->
              <div v-if="searchResults.tasks.length > 0" class="mb-4">
                <h6 class="text-muted mb-2">TASKS</h6>
                <div 
                  v-for="task in searchResults.tasks" 
                  :key="task.id"
                  class="search-result-item p-2 rounded mb-1"
                  @click="navigateTo(`/tasks`, task.id)"
                >
                  <div class="d-flex align-items-center">
                    <i class="bi bi-check2-square me-3"></i>
                    <div>
                      <div class="fw-semibold">{{ task.title }}</div>
                      <small class="text-muted">{{ task.projectName || 'No project' }}</small>
                    </div>
                    <span :class="`badge ms-auto priority-${task.priority.toLowerCase()}`">
                      {{ task.priority }}
                    </span>
                  </div>
                </div>
              </div>

              <!-- Projects Results -->
              <div v-if="searchResults.projects.length > 0" class="mb-4">
                <h6 class="text-muted mb-2">PROJECTS</h6>
                <div 
                  v-for="project in searchResults.projects" 
                  :key="project.id"
                  class="search-result-item p-2 rounded mb-1"
                  @click="navigateTo(`/projects/${project.id}`)"
                >
                  <div class="d-flex align-items-center">
                    <i class="bi bi-folder me-3"></i>
                    <div>
                      <div class="fw-semibold">{{ project.name }}</div>
                      <small class="text-muted">{{ project.description?.substring(0, 50) }}</small>
                    </div>
                    <span class="badge bg-info ms-auto">{{ project.status }}</span>
                  </div>
                </div>
              </div>

              <!-- Notes Results -->
              <div v-if="searchResults.notes.length > 0" class="mb-4">
                <h6 class="text-muted mb-2">NOTES</h6>
                <div 
                  v-for="note in searchResults.notes" 
                  :key="note.id"
                  class="search-result-item p-2 rounded mb-1"
                  @click="navigateTo('/notes', note.id)"
                >
                  <div class="d-flex align-items-center">
                    <i class="bi bi-journal-text me-3"></i>
                    <div>
                      <div class="fw-semibold">{{ note.title }}</div>
                      <small class="text-muted">{{ note.content?.substring(0, 50) }}</small>
                    </div>
                    <span class="badge bg-secondary ms-auto">{{ note.category }}</span>
                  </div>
                </div>
              </div>

              <!-- Reminders Results -->
              <div v-if="searchResults.reminders.length > 0" class="mb-4">
                <h6 class="text-muted mb-2">REMINDERS</h6>
                <div 
                  v-for="reminder in searchResults.reminders" 
                  :key="reminder.id"
                  class="search-result-item p-2 rounded mb-1"
                  @click="navigateTo('/reminders', reminder.id)"
                >
                  <div class="d-flex align-items-center">
                    <i class="bi bi-bell me-3"></i>
                    <div>
                      <div class="fw-semibold">{{ reminder.title }}</div>
                      <small class="text-muted">{{ reminder.date }} {{ reminder.time }}</small>
                    </div>
                    <span :class="`badge ms-auto priority-${reminder.priority.toLowerCase()}`">
                      {{ reminder.priority }}
                    </span>
                  </div>
                </div>
              </div>

              <!-- No Results -->
              <div v-if="!hasResults" class="text-center py-5">
                <i class="bi bi-search display-4 text-muted d-block mb-3"></i>
                <p class="text-muted">No results found for "{{ searchTerm }}"</p>
              </div>
            </div>

            <!-- Recent Items (when no search) -->
            <div v-else>
              <h6 class="text-muted mb-3">RECENT ITEMS</h6>
              <div 
                v-for="item in recentItems" 
                :key="item.id"
                class="search-result-item p-2 rounded mb-1"
                @click="navigateTo(item.route)"
              >
                <div class="d-flex align-items-center">
                  <i :class="`bi ${item.icon} me-3`"></i>
                  <div>
                    <div class="fw-semibold">{{ item.title }}</div>
                    <small class="text-muted">{{ item.subtitle }}</small>
                  </div>
                  <span class="badge bg-light text-dark ms-auto">{{ item.type }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useTaskStore } from '../../stores/taskStore'
import { useProjectStore } from '../../stores/projectStore'
import { useNoteStore } from '../../stores/noteStore'
import { useReminderStore } from '../../stores/reminderStore'
import { Modal } from 'bootstrap'

const router = useRouter()
const taskStore = useTaskStore()
const projectStore = useProjectStore()
const noteStore = useNoteStore()
const reminderStore = useReminderStore()

const searchTerm = ref('')
const searchInput = ref(null)
let searchModal = null

const searchResults = computed(() => {
  const term = searchTerm.value.toLowerCase()
  
  return {
    tasks: taskStore.tasks.filter(task => 
      task.title.toLowerCase().includes(term) ||
      (task.description && task.description.toLowerCase().includes(term))
    ).slice(0, 5),
    
    projects: projectStore.projects.filter(project => 
      project.name.toLowerCase().includes(term) ||
      (project.description && project.description.toLowerCase().includes(term))
    ).slice(0, 5),
    
    notes: noteStore.notes.filter(note => 
      note.title.toLowerCase().includes(term) ||
      note.content.toLowerCase().includes(term)
    ).slice(0, 5),
    
    reminders: reminderStore.reminders.filter(reminder => 
      reminder.title.toLowerCase().includes(term) ||
      (reminder.description && reminder.description.toLowerCase().includes(term))
    ).slice(0, 5)
  }
})

const hasResults = computed(() => {
  return searchResults.value.tasks.length > 0 ||
         searchResults.value.projects.length > 0 ||
         searchResults.value.notes.length > 0 ||
         searchResults.value.reminders.length > 0
})

const recentItems = computed(() => {
  const items = []
  
  // Add recent tasks
  taskStore.tasks.slice(0, 2).forEach(task => {
    items.push({
      id: task.id,
      title: task.title,
      subtitle: 'Task',
      type: 'Task',
      icon: 'bi-check2-square',
      route: '/tasks'
    })
  })
  
  // Add recent projects
  projectStore.projects.slice(0, 2).forEach(project => {
    items.push({
      id: project.id,
      title: project.name,
      subtitle: project.status,
      type: 'Project',
      icon: 'bi-folder',
      route: `/projects/${project.id}`
    })
  })
  
  // Add recent notes
  noteStore.notes.slice(0, 2).forEach(note => {
    items.push({
      id: note.id,
      title: note.title,
      subtitle: note.category,
      type: 'Note',
      icon: 'bi-journal-text',
      route: '/notes'
    })
  })
  
  return items
})

onMounted(() => {
  searchModal = new Modal(document.getElementById('globalSearchModal'))
  
  // Add keyboard shortcut listener
  window.addEventListener('keydown', handleKeyboardShortcut)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyboardShortcut)
})

function handleKeyboardShortcut(event) {
  if ((event.ctrlKey || event.metaKey) && event.key === 'k') {
    event.preventDefault()
    openSearch()
  }
}

function openSearch() {
  searchTerm.value = ''
  searchModal.show()
  setTimeout(() => {
    searchInput.value?.focus()
  }, 100)
}

function closeSearch() {
  searchModal.hide()
}

function performSearch() {
  // Search is reactive, no need to do anything here
}

function navigateTo(route, id = null) {
  closeSearch()
  router.push(route)
  
  // If we have an ID, we can navigate to specific item after route loads
  if (id) {
    setTimeout(() => {
      // Store specific navigation
      if (route === '/notes') {
        noteStore.selectNote(id)
      }
    }, 100)
  }
}
</script>

<style scoped>
.search-trigger {
  display: flex;
  align-items: center;
  padding: 0.5rem 1rem;
  background: var(--app-bg);
  border: 1px solid var(--app-border);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  min-width: 200px;
}

.search-trigger:hover {
  border-color: var(--app-primary);
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
}

.search-result-item {
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.search-result-item:hover {
  background-color: var(--app-bg);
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