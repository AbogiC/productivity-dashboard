<template>
  <div class="app-card">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h3 class="h6 fw-bold mb-0">UPCOMING REMINDERS</h3>
      <RouterLink to="/reminders" class="btn btn-sm btn-outline-primary">View All</RouterLink>
    </div>
    
    <div v-if="reminders.length === 0" class="text-center py-4">
      <i class="bi bi-bell display-4 text-muted"></i>
      <p class="text-muted mt-3">No upcoming reminders</p>
    </div>
    
    <div v-else>
      <div v-for="reminder in reminders.slice(0, 3)" :key="reminder.id" 
           class="d-flex align-items-center p-3 border-bottom">
        <div class="reminder-icon me-3">
          <i class="bi bi-bell"></i>
        </div>
        <div class="flex-grow-1">
          <div class="fw-semibold">{{ reminder.title }}</div>
          <div class="small text-muted">
            <i class="bi bi-clock me-1"></i>
            {{ formatDateTime(reminder.date, reminder.time) }}
          </div>
        </div>
        <span :class="`badge app-badge priority-${reminder.priority.toLowerCase()}`">
          {{ reminder.priority }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useReminderStore } from '../../stores/reminderStore'

const reminderStore = useReminderStore()

const reminders = computed(() => reminderStore.upcomingReminders)

function formatDateTime(date, time) {
  const reminderDate = new Date(`${date}T${time}`)
  return reminderDate.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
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
  background: var(--app-bg);
  display: flex;
  align-items: center;
  justify-content: center;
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

.priority-urgent {
  background: #dc2626;
  color: white;
}
</style>