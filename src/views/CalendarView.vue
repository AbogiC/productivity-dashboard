<template>
  <div class="calendar-view">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h1 class="h3 mb-0">Calendar</h1>
      <div class="d-flex gap-2">
        <button class="btn app-btn app-btn-primary" @click="openAddEvent">
          <i class="bi bi-calendar-plus me-2"></i>New Event
        </button>
      </div>
    </div>

    <div class="app-card">
      <!-- Calendar Header -->
      <div class="calendar-header p-3 border-bottom">
        <div class="d-flex justify-content-between align-items-center">
          <div class="d-flex align-items-center gap-2">
            <button class="btn btn-sm btn-outline-secondary" @click="calendarStore.goToToday">
              Today
            </button>
            <button class="btn btn-sm btn-link" @click="calendarStore.previousPeriod">
              <i class="bi bi-chevron-left"></i>
            </button>
            <button class="btn btn-sm btn-link" @click="calendarStore.nextPeriod">
              <i class="bi bi-chevron-right"></i>
            </button>
            <h2 class="h5 mb-0 ms-2">{{ calendarTitle }}</h2>
          </div>
          
          <div class="btn-group">
            <button 
              v-for="view in viewOptions" 
              :key="view.value"
              class="btn btn-sm"
              :class="calendarStore.currentView === view.value ? 'btn-primary' : 'btn-outline-primary'"
              @click="calendarStore.setView(view.value)"
            >
              {{ view.label }}
            </button>
          </div>
        </div>
      </div>

      <!-- Month View -->
      <div v-if="calendarStore.currentView === 'month'" class="month-view">
        <div class="row g-0 border-bottom">
          <div v-for="day in weekDays" :key="day" class="col text-center py-2 border-end">
            <small class="fw-bold text-muted">{{ day }}</small>
          </div>
        </div>
        
        <div class="row g-0">
          <div 
            v-for="(day, index) in monthDays" 
            :key="index"
            class="col calendar-cell"
            :class="{ 'bg-light': !day.isCurrentMonth, 'border-end': true, 'border-bottom': true }"
            @click="selectDate(day.date)"
          >
            <div class="p-2">
              <div class="d-flex justify-content-between align-items-center mb-2">
                <small class="fw-bold" :class="{ 'text-muted': !day.isCurrentMonth, 'text-primary': day.isToday }">
                  {{ day.dayNumber }}
                </small>
                <button 
                  v-if="day.isCurrentMonth"
                  class="btn btn-sm btn-link p-0"
                  @click.stop="openAddEvent(day.date)"
                >
                  <i class="bi bi-plus-circle small"></i>
                </button>
              </div>
              
              <div v-if="getEventsForDate(day.date).length > 0" class="event-list">
                <div 
                  v-for="event in getEventsForDate(day.date).slice(0, 3)" 
                  :key="event.id"
                  class="event-item mb-1 p-1 rounded small"
                  :style="{ backgroundColor: event.color + '20', borderLeft: `3px solid ${event.color}` }"
                  @click.stop="viewEvent(event)"
                >
                  <div class="text-truncate">{{ event.title }}</div>
                </div>
                <small v-if="getEventsForDate(day.date).length > 3" class="text-muted">
                  +{{ getEventsForDate(day.date).length - 3 }} more
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Week View -->
      <div v-if="calendarStore.currentView === 'week'" class="week-view">
        <div class="row g-0 border-bottom">
          <div v-for="day in weekDays" :key="day" class="col text-center py-2 border-end">
            <small class="fw-bold text-muted">{{ day }}</small>
          </div>
        </div>
        
        <div class="row g-0">
          <div v-for="day in weekDates" :key="day.toISOString()" class="col border-end">
            <div class="week-day p-2">
              <div class="text-center mb-3">
                <small class="fw-bold" :class="{ 'text-primary': isToday(day) }">
                  {{ day.getDate() }}
                </small>
              </div>
              
              <div v-if="getEventsForDate(day).length > 0" class="event-list">
                <div 
                  v-for="event in getEventsForDate(day)" 
                  :key="event.id"
                  class="event-item mb-2 p-2 rounded small"
                  :style="{ backgroundColor: event.color + '20', borderLeft: `3px solid ${event.color}` }"
                  @click="viewEvent(event)"
                >
                  <div class="fw-semibold mb-1">{{ event.title }}</div>
                  <div class="text-muted small">
                    <i class="bi bi-clock me-1"></i>
                    {{ event.startDate }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Day View -->
      <div v-if="calendarStore.currentView === 'day'" class="day-view p-3">
        <h3 class="h5 mb-4">{{ formatFullDate(calendarStore.currentDate) }}</h3>
        
        <div v-if="todayEvents.length === 0" class="text-center py-5 text-muted">
          <i class="bi bi-calendar-x display-4 d-block mb-3"></i>
          <p>No events for this day</p>
        </div>
        
        <div v-else class="timeline">
          <div v-for="event in todayEvents" :key="event.id" class="timeline-item d-flex mb-3">
            <div class="timeline-time pe-3 text-end" style="width: 80px;">
              <small class="fw-bold">{{ event.startDate }}</small>
            </div>
            <div class="timeline-content flex-grow-1">
              <div class="app-card p-3" :style="{ borderLeft: `4px solid ${event.color}` }">
                <div class="d-flex justify-content-between align-items-start">
                  <div>
                    <h4 class="h6 mb-1">{{ event.title }}</h4>
                    <p v-if="event.description" class="small text-muted mb-2">{{ event.description }}</p>
                    <span class="badge" :style="{ backgroundColor: event.color }">
                      {{ event.category }}
                    </span>
                  </div>
                  <div class="dropdown">
                    <button class="btn btn-sm btn-link" data-bs-toggle="dropdown">
                      <i class="bi bi-three-dots-vertical"></i>
                    </button>
                    <ul class="dropdown-menu dropdown-menu-end">
                      <li>
                        <button class="dropdown-item" @click="editEvent(event)">
                          <i class="bi bi-pencil me-2"></i>Edit
                        </button>
                      </li>
                      <li>
                        <button class="dropdown-item" @click="confirmDelete(event)">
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

    <!-- Add/Edit Event Modal -->
    <div class="modal fade" id="eventModal" tabindex="-1">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">{{ editingEvent ? 'Edit Event' : 'New Event' }}</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="saveEvent">
              <div class="mb-3">
                <label class="form-label">Title *</label>
                <input v-model="eventForm.title" type="text" class="form-control app-input" required>
              </div>
              <div class="mb-3">
                <label class="form-label">Description</label>
                <textarea v-model="eventForm.description" class="form-control app-input" rows="3"></textarea>
              </div>
              <div class="row">
                <div class="col-md-6 mb-3">
                  <label class="form-label">Start Date *</label>
                  <input v-model="eventForm.startDate" type="date" class="form-control app-input" required>
                </div>
                <div class="col-md-6 mb-3">
                  <label class="form-label">End Date *</label>
                  <input v-model="eventForm.endDate" type="date" class="form-control app-input" required>
                </div>
              </div>
              <div class="row">
                <div class="col-md-6 mb-3">
                  <label class="form-label">Category</label>
                  <select v-model="eventForm.category" class="form-select app-input">
                    <option value="General">General</option>
                    <option value="Work">Work</option>
                    <option value="Personal">Personal</option>
                    <option value="Meeting">Meeting</option>
                    <option value="Deadline">Deadline</option>
                  </select>
                </div>
                <div class="col-md-6 mb-3">
                  <label class="form-label">Color</label>
                  <input v-model="eventForm.color" type="color" class="form-control form-control-color app-input">
                </div>
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
            <button type="button" class="btn app-btn app-btn-primary" @click="saveEvent">
              {{ editingEvent ? 'Update Event' : 'Create Event' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- View Event Modal -->
    <div class="modal fade" id="viewEventModal" tabindex="-1">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">{{ viewingEvent?.title }}</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <p v-if="viewingEvent?.description" class="mb-3">{{ viewingEvent?.description }}</p>
            
            <div class="mb-2">
              <small class="text-muted">Date</small>
              <div>
                <i class="bi bi-calendar me-2"></i>
                {{ formatDateRange(viewingEvent?.startDate, viewingEvent?.endDate) }}
              </div>
            </div>
            
            <div class="mb-2">
              <small class="text-muted">Category</small>
              <div>
                <span class="badge" :style="{ backgroundColor: viewingEvent?.color }">
                  {{ viewingEvent?.category }}
                </span>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
            <button type="button" class="btn btn-primary" @click="editEvent(viewingEvent)" data-bs-dismiss="modal">
              Edit
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <ConfirmModal 
      modal-id="deleteEventModal"
      title="Delete Event"
      :message="`Are you sure you want to delete "${eventToDelete?.title}"?`"
      confirm-text="Delete"
      @confirm="deleteEvent"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useCalendarStore } from '../stores/calendarStore'
import EmptyState from '../components/common/EmptyState.vue'
import ConfirmModal from '../components/common/ConfirmModal.vue'
import { Modal } from 'bootstrap'

const calendarStore = useCalendarStore()
const editingEvent = ref(null)
const viewingEvent = ref(null)
const eventToDelete = ref(null)
let eventModal = null
let viewEventModal = null
let deleteModal = null

const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const viewOptions = [
  { label: 'Month', value: 'month' },
  { label: 'Week', value: 'week' },
  { label: 'Day', value: 'day' }
]

const eventForm = ref({
  title: '',
  description: '',
  startDate: '',
  endDate: '',
  category: 'General',
  color: '#6366f1'
})

const calendarTitle = computed(() => {
  const date = calendarStore.currentDate
  if (calendarStore.currentView === 'month') {
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  } else if (calendarStore.currentView === 'week') {
    const start = calendarStore.getStartOfWeek(date)
    const end = new Date(start)
    end.setDate(end.getDate() + 6)
    return `${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${end.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
  } else {
    return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
  }
})

const monthDays = computed(() => {
  const year = calendarStore.currentDate.getFullYear()
  const month = calendarStore.currentDate.getMonth()
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  const days = []
  
  // Add days from previous month
  const startingDay = firstDay.getDay()
  for (let i = startingDay - 1; i >= 0; i--) {
    const date = new Date(year, month, -i)
    days.push({
      date,
      dayNumber: date.getDate(),
      isCurrentMonth: false,
      isToday: date.toDateString() === new Date().toDateString()
    })
  }
  
  // Add days of current month
  for (let i = 1; i <= lastDay.getDate(); i++) {
    const date = new Date(year, month, i)
    days.push({
      date,
      dayNumber: i,
      isCurrentMonth: true,
      isToday: date.toDateString() === new Date().toDateString()
    })
  }
  
  // Add days from next month to complete the grid
  const totalCells = Math.ceil(days.length / 7) * 7
  for (let i = days.length; i < totalCells; i++) {
    const date = new Date(year, month + 1, i - lastDay.getDate() + 1)
    days.push({
      date,
      dayNumber: date.getDate(),
      isCurrentMonth: false,
      isToday: date.toDateString() === new Date().toDateString()
    })
  }
  
  return days
})

const weekDates = computed(() => {
  const start = calendarStore.getStartOfWeek(calendarStore.currentDate)
  const dates = []
  for (let i = 0; i < 7; i++) {
    const date = new Date(start)
    date.setDate(date.getDate() + i)
    dates.push(date)
  }
  return dates
})

const todayEvents = computed(() => {
  const today = calendarStore.currentDate.toDateString()
  return calendarStore.events.filter(event => {
    const eventDate = new Date(event.startDate).toDateString()
    return eventDate === today
  })
})

onMounted(() => {
  eventModal = new Modal(document.getElementById('eventModal'))
  viewEventModal = new Modal(document.getElementById('viewEventModal'))
  deleteModal = new Modal(document.getElementById('deleteEventModal'))
})

function getEventsForDate(date) {
  return calendarStore.getEventsForDate(date)
}

function selectDate(date) {
  calendarStore.setDate(date)
}

function openAddEvent(date = null) {
  editingEvent.value = null
  const startDate = date ? date.toISOString().split('T')[0] : new Date().toISOString().split('T')[0]
  
  eventForm.value = {
    title: '',
    description: '',
    startDate,
    endDate: startDate,
    category: 'General',
    color: '#6366f1'
  }
  
  eventModal.show()
}

function editEvent(event) {
  editingEvent.value = event
  eventForm.value = {
    title: event.title,
    description: event.description || '',
    startDate: event.startDate,
    endDate: event.endDate,
    category: event.category,
    color: event.color
  }
  eventModal.show()
}

function viewEvent(event) {
  viewingEvent.value = event
  viewEventModal.show()
}

function saveEvent() {
  if (!eventForm.value.title.trim() || !eventForm.value.startDate || !eventForm.value.endDate) return

  if (editingEvent.value) {
    calendarStore.updateEvent(editingEvent.value.id, eventForm.value)
  } else {
    calendarStore.addEvent(eventForm.value)
  }
  
  eventModal.hide()
}

function confirmDelete(event) {
  eventToDelete.value = event
  deleteModal.show()
}

function deleteEvent() {
  if (eventToDelete.value) {
    calendarStore.deleteEvent(eventToDelete.value.id)
    eventToDelete.value = null
  }
}

function isToday(date) {
  return date.toDateString() === new Date().toDateString()
}

function formatFullDate(date) {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  })
}

function formatDateRange(startDate, endDate) {
  if (!startDate) return 'Not set'
  if (startDate === endDate) {
    return new Date(startDate).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
  }
  return `${new Date(startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${new Date(endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
}
</script>

<style scoped>
.calendar-cell {
  min-height: 120px;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.calendar-cell:hover {
  background-color: var(--app-bg);
}

.event-item {
  cursor: pointer;
  transition: opacity 0.2s ease;
}

.event-item:hover {
  opacity: 0.8;
}

.week-day {
  min-height: 200px;
}

.timeline-item {
  position: relative;
}

.timeline-item::before {
  content: '';
  position: absolute;
  left: 75px;
  top: 0;
  bottom: 0;
  width: 2px;
  background: var(--app-border);
}
</style>