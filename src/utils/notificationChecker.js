import { useTaskStore } from '../stores/taskStore'
import { useProjectStore } from '../stores/projectStore'
import { useReminderStore } from '../stores/reminderStore'
import { useReflectionStore } from '../stores/reflectionStore'
import { useNotificationStore } from '../stores/notificationStore'

let checkInterval = null

export function startNotificationChecker() {
  // Check for notifications initially
  checkForNotifications()
  
  // Check every 5 minutes
  checkInterval = setInterval(checkForNotifications, 5 * 60 * 1000)
}

export function stopNotificationChecker() {
  if (checkInterval) {
    clearInterval(checkInterval)
    checkInterval = null
  }
}

export function checkForNotifications() {
  const taskStore = useTaskStore()
  const projectStore = useProjectStore()
  const reminderStore = useReminderStore()
  const reflectionStore = useReflectionStore()
  const notificationStore = useNotificationStore()
  
  const now = new Date()
  const today = now.toDateString()
  
  // Check for tasks due today
  const tasksDueToday = taskStore.tasks.filter(task => {
    if (task.status === 'Completed' || task.status === 'Cancelled') return false
    if (!task.dueDate) return false
    return new Date(task.dueDate).toDateString() === today
  })
  
  if (tasksDueToday.length > 0) {
    tasksDueToday.forEach(task => {
      // Check if task is due within 1 hour
      if (task.dueTime) {
        const [hours, minutes] = task.dueTime.split(':')
        const dueDateTime = new Date()
        dueDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0)
        
        const timeDiff = dueDateTime - now
        if (timeDiff > 0 && timeDiff <= 60 * 60 * 1000) {
          notificationStore.notifyTaskDue(task)
        }
      } else {
        notificationStore.notifyTaskDue(task)
      }
    })
  }
  
  // Check for project deadlines
  projectStore.projects.forEach(project => {
    if (!project.deadline || project.status === 'Completed' || project.status === 'Cancelled') return
    
    const deadline = new Date(project.deadline)
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    
    if (deadline.toDateString() === tomorrow.toDateString()) {
      notificationStore.notifyProjectDeadline(project)
    }
  })
  
  // Check for upcoming reminders
  reminderStore.reminders.forEach(reminder => {
    if (reminder.isCompleted) return
    
    const reminderDate = new Date(`${reminder.date}T${reminder.time}`)
    const timeDiff = reminderDate - now
    
    // Notify if reminder is within 15 minutes
    if (timeDiff > 0 && timeDiff <= 15 * 60 * 1000) {
      notificationStore.notifyReminder(reminder)
    }
  })
  
  // Check for unfinished tasks
  const unfinishedTasks = taskStore.pendingTasks
  if (unfinishedTasks.length > 0 && now.getHours() >= 17) {
    notificationStore.notifyUnfinishedTasks(unfinishedTasks.length)
  }
  
  // Check if daily reflection is not completed (in the evening)
  if (!reflectionStore.hasTodayReflection && now.getHours() >= 20) {
    notificationStore.notifyReflectionNeeded()
  }
}