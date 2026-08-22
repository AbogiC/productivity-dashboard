<template>
  <div class="app-card">
    <h3 class="h6 fw-bold mb-4">TODAY'S OVERVIEW</h3>
    <div class="row g-3">
      <div class="col-6 col-md-3">
        <div class="text-center p-3 rounded bg-primary bg-opacity-10">
          <div class="h2 fw-bold text-primary mb-1">{{ stats.totalTasks }}</div>
          <div class="small text-muted">Total Tasks</div>
        </div>
      </div>
      <div class="col-6 col-md-3">
        <div class="text-center p-3 rounded bg-success bg-opacity-10">
          <div class="h2 fw-bold text-success mb-1">{{ stats.completedTasks }}</div>
          <div class="small text-muted">Completed</div>
        </div>
      </div>
      <div class="col-6 col-md-3">
        <div class="text-center p-3 rounded bg-warning bg-opacity-10">
          <div class="h2 fw-bold text-warning mb-1">{{ stats.pendingTasks }}</div>
          <div class="small text-muted">Pending</div>
        </div>
      </div>
      <div class="col-6 col-md-3">
        <div class="text-center p-3 rounded bg-info bg-opacity-10">
          <div class="h2 fw-bold text-info mb-1">{{ stats.upcomingReminders }}</div>
          <div class="small text-muted">Reminders</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useTaskStore } from '../../stores/taskStore'
import { useReminderStore } from '../../stores/reminderStore'

const taskStore = useTaskStore()
const reminderStore = useReminderStore()

const stats = computed(() => ({
  totalTasks: taskStore.todayTasks.length,
  completedTasks: taskStore.todayTasks.filter(t => t.status === 'Completed').length,
  pendingTasks: taskStore.todayTasks.filter(t => t.status !== 'Completed').length,
  upcomingReminders: reminderStore.upcomingReminders.length
}))
</script>