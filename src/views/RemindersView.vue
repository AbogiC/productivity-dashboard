<template>
  <div class="reminders-view">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h1 class="h3 mb-0">Reminders</h1>
      <button class="btn app-btn app-btn-primary" @click="openAddReminder">
        <i class="bi bi-bell-plus me-2"></i>New Reminder
      </button>
    </div>

    <!-- Filters -->
    <div class="app-card mb-4">
      <div class="d-flex gap-2 flex-wrap">
        <button 
          v-for="filter in filters" 
          :key="filter.value"
          class="btn"
          :class="activeFilter === filter.value ? 'btn-primary' : 'btn-outline-primary'"
          @click="activeFilter = filter.value"
        >
          <i :class="`bi ${filter.icon} me-2`"></i>
          {{ filter.label }}
          <span class="badge bg-secondary ms-2">{{ getFilterCount(filter.value) }}</span>
        </button>
      </div>
    </div>

    <!-- Reminders List -->
    <div v-if="filteredReminders.length === 0">
      <EmptyState 
        icon="bi-bell"
        title="No reminders found"
        description="Create a reminder to stay on track"
        action-text="New Reminder"
        action-icon="bi-bell-plus"
        @action="openAddReminder"
      />
    </div>

    <div v-else class="row g-3">
      <div v-for="reminder in filteredReminders" :key="reminder.id" class="col-12">
        <div class="app-card reminder-card" :class="{ 'opacity-50': reminder.isCompleted }">
          <div class="d-flex align-items-start gap-3">
            <div class="reminder-icon" :class="`priority-${reminder.priority.toLowerCase()}`">
              <i class="bi bi-bell"></i>
            </div>
            
            <div class="flex-grow-1">
              <div class="d-flex justify-content-between align-items-start">
                <div>
                  <h3 class="h6 mb-1" :class="{ 'text-decoration-line-through': reminder.isCompleted }">
                    {{ reminder.title }}
                  </h3>
                  <p v-if="reminder.description" class="small text-muted mb-2">{{ reminder.description }}</p>
                  
                  <div class="d-flex flex-wrap gap-2 mb-2">
                    <span class="badge bg-light text-dark">
                      <i class="bi bi-calendar me-1"></i>
                      {{ formatDate(reminder.date) }}
                    </span>
                    <span class="badge bg-light text-dark">
                      <i class="bi bi-clock me-1"></i>
                      {{ formatTime(reminder.time) }}
                    </span>
                    <span v-if="reminder.repeat !== 'none'" class="badge bg-info">
                      <i class="bi bi-arrow-repeat me-1"></i>
                      {{ reminder.repeat }}
                    </span>
                  </div>
                  
                  <span :class="`badge app-badge priority-${reminder.priority.toLowerCase()}`">
                    {{ reminder.priority }}
                  </span>
                </div>
                
                <div class="d-flex gap-2">
                  <button 
                    class="btn btn-sm"
                    :class="reminder.isCompleted ? 'btn-outline-secondary' : 'btn-outline-success'"
                    @click="toggleComplete(reminder)"
                  >
                    <i :class="`bi ${reminder.isCompleted ? 'bi-arrow-counterclockwise' : 'bi-check-lg'}`"></i>
                  </button>
                  
                  <button 
                    v-if="!reminder.isCompleted"
                    class="btn btn-sm btn-outline-warning"
                    title="Snooze 15 minutes"
                    @click="snoozeReminder(reminder)"
                  >
                    <i class="bi bi-alarm"></i>
                  </button>
                  
                  <div class="dropdown">
                    <button class="btn btn-sm btn-link" data-bs-toggle="dropdown">
                      <i class="bi bi-three-dots-vertical"></i>
                    </button>
                    <ul class="dropdown-menu dropdown-menu-end">
                      <li>
                        <button class="dropdown-item" @click="editReminder(reminder)">
                          <i class="bi bi-pencil me-2"></i>Edit
                        </button>
                      </li>
                      <li>
                        <button class="dropdown-item" @click="confirmDelete(reminder)">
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

    <!-- Add/Edit Reminder Modal -->
    <div class="modal fade" id="reminderModal" tabindex="-1">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">{{ editingReminder ? 'Edit Reminder' : 'New Reminder' }}</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="saveReminder">
              <div class="mb-3">
                <label class="form-label">Title *</label>
                <input v-model="reminderForm.title" type="text" class="form-control app-input" required>
              </div>
              <div class="mb-3">
                <label class="form-label">Description</label>
                <textarea v-model="reminderForm.description" class="form-control app-input" rows="3"></textarea>
              </div>
              <div class="row">
                <div class="col-md-6 mb-3">
                  <label class="form-label">Date *</label>
                  <input v-model="reminderForm.date" type="date" class="form-control app-input" required>
                </div>
                <div class="col-md-6 mb-3">
                  <label class="form-label">Time *</label>
                  <input v-model="reminderForm.time" type="time" class="form-control app-input" required>
                </div>
              </div>
              <div class="row">
                <div class="col-md-6 mb-3">
                  <label class="form-label">Priority</label>
                  <select v-model="reminderForm.priority" class="form-select app-input">
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </div>
                <div class="col-md-6 mb-3">
                  <label class="form-label">Repeat</label>
                  <select v-model="reminderForm.repeat" class="form-select app-input">
                    <option value="none">None</option>
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
            <button type="button" class="btn app-btn app-btn-primary" @click="saveReminder">
              {{ editingReminder ? 'Update Reminder' : 'Create Reminder' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <ConfirmModal 
      modal-id="deleteReminderModal"
      title="Delete Reminder"
      :message="`Are you sure you want to delete "${reminderToDelete?.title}"?`"
      confirm-text="Delete"
      @confirm="deleteReminder"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useReminderStore } from '../stores/reminderStore'
import EmptyState from '../components/common/EmptyState.vue'
import ConfirmModal from '../components/common/ConfirmModal.vue'
import { Modal } from 'bootstrap'

const reminderStore = useReminderStore()

const activeFilter = ref('all')
const editingReminder = ref(null)
const reminderToDelete = ref(null)
let reminderModal = null
let deleteModal = null

const filters = [
  { label: 'All', value: 'all', icon: 'bi-bell' },
  { label: 'Today', value: 'today', icon: 'bi-calendar-day' },
  { label: 'Upcoming', value: 'upcoming', icon: 'bi-calendar-event' },
  { label: 'Completed', value: 'completed', icon: 'bi-check-circle' },
  { label: 'Overdue', value: 'overdue', icon: 'bi-exclamation-triangle' }
]

const reminderForm = ref({
  title: '',
  description: '',
  date: '',
  time: '',
  priority: 'Medium',
  repeat: 'none'
})

const filteredReminders = computed(() => {
  return reminderStore.filterReminders(activeFilter.value)
})

onMounted(() => {
  reminderModal = new Modal(document.getElementById('reminderModal'))
  deleteModal = new Modal(document.getElementById('deleteReminderModal'))
})

function getFilterCount(filter) {
  return reminderStore.filterReminders(filter).length
}

function openAddReminder() {
  editingReminder.value = null
  const now = new Date()
  reminderForm.value = {
    title: '',
    description: '',
    date: now.toISOString().split('T')[0],
    time: now.toTimeString().slice(0, 5),
    priority: 'Medium',
    repeat: 'none'
  }
  reminderModal.show()
}

function editReminder(reminder) {
  editingReminder.value = reminder
  reminderForm.value = {
    title: reminder.title,
    description: reminder.description || '',
    date: reminder.date,
    time: reminder.time,
    priority: reminder.priority,
    repeat: reminder.repeat
  }
  reminderModal.show()
}

function saveReminder() {
  if (!reminderForm.value.title.trim() || !reminderForm.value.date || !reminderForm.value.time) return

  if (editingReminder.value) {
    reminderStore.updateReminder(editingReminder.value.id, reminderForm.value)
  } else {
    reminderStore.addReminder(reminderForm.value)
  }
  
  reminderModal.hide()
}

function toggleComplete(reminder) {
  reminderStore.toggleComplete(reminder.id)
}

function snoozeReminder(reminder) {
  reminderStore.snoozeReminder(reminder.id, 15)
}

function confirmDelete(reminder) {
  reminderToDelete.value = reminder
  deleteModal.show()
}

function deleteReminder() {
  if (reminderToDelete.value) {
    reminderStore.deleteReminder(reminderToDelete.value.id)
    reminderToDelete.value = null
  }
}

function formatDate(date) {
  return new Date(date).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })
}

function formatTime(time) {
  return new Date(`2000-01-01T${time}`).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit'
  })
}
</script>

<style scoped>
.reminder-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.priority-low {
  background: #10b981;
}

.priority-medium {
  background: #f59e0b;
}

.priority-high {
  background: #ef4444;
}

.priority-urgent {
  background: #dc2626;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
}

.reminder-card {
  transition: all 0.2s ease;
}

.reminder-card:hover {
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  transform: translateY(-1px);
}
</style>