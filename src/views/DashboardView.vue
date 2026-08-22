<template>
  <div class="dashboard-view">
    <!-- Quick Actions -->
    <div v-if="settingsStore.dashboardSettings.showQuickActions" class="row mb-4 g-3">
      <div class="col-12">
        <div class="d-flex flex-wrap gap-2">
          <button class="btn app-btn app-btn-primary" @click="quickAction('note')">
            <i class="bi bi-plus-circle me-2"></i>New Note
          </button>
          <button class="btn btn-outline-primary app-btn" @click="quickAction('task')">
            <i class="bi bi-check2-circle me-2"></i>New Task
          </button>
          <button class="btn btn-outline-primary app-btn" @click="quickAction('reminder')">
            <i class="bi bi-bell me-2"></i>New Reminder
          </button>
          <button class="btn btn-outline-primary app-btn" @click="quickAction('project')">
            <i class="bi bi-folder-plus me-2"></i>New Project
          </button>
          <button class="btn btn-outline-primary app-btn" @click="quickAction('reflection')">
            <i class="bi bi-journal-check me-2"></i>Daily Reflection
          </button>
        </div>
      </div>
    </div>

    <!-- Today's Overview -->
    <div v-if="settingsStore.widgetSettings.todayOverview" class="row mb-4 g-3">
      <div class="col-12">
        <TodayOverview />
      </div>
    </div>

    <!-- Main Widgets -->
    <div class="row g-4">
      <div v-if="settingsStore.widgetSettings.todayTasks" class="col-lg-7">
        <TodayTasks />
      </div>
      
      <div v-if="settingsStore.widgetSettings.upcomingReminders" class="col-lg-5">
        <UpcomingReminders />
      </div>
      
      <div v-if="settingsStore.widgetSettings.activeProjects" class="col-lg-7">
        <ActiveProjects />
      </div>
      
      <div v-if="settingsStore.widgetSettings.recentNotes" class="col-lg-5">
        <RecentNotes />
      </div>
      
      <div v-if="settingsStore.widgetSettings.dailyReflection" class="col-12">
        <DailyReflectionCard />
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useSettingsStore } from '../stores/settingsStore'
import TodayOverview from '../components/dashboard/TodayOverview.vue'
import TodayTasks from '../components/dashboard/TodayTasks.vue'
import UpcomingReminders from '../components/dashboard/UpcomingReminders.vue'
import ActiveProjects from '../components/dashboard/ActiveProjects.vue'
import RecentNotes from '../components/dashboard/RecentNotes.vue'
import DailyReflectionCard from '../components/dashboard/DailyReflectionCard.vue'

const router = useRouter()
const settingsStore = useSettingsStore()

function quickAction(type) {
  const routes = {
    note: '/notes',
    task: '/tasks',
    reminder: '/reminders',
    project: '/projects',
    reflection: '/reflection'
  }
  router.push(routes[type])
}
</script>