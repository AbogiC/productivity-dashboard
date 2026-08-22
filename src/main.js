import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap-icons/font/bootstrap-icons.css'
import './assets/styles/main.css'
import { dataService } from './services/dataService'
import { themeManager } from './utils/themeManager'
import { focusDirective, clickOutsideDirective, tooltipDirective } from './directives/accessibility'

// Initialize data service and theme
try {
  dataService.initializeSampleData()
  themeManager.listenForSystemChanges()
} catch (error) {
  console.error('Failed to initialize application:', error)
}

// Performance monitoring in development
if (import.meta.env.DEV) {
  window.addEventListener('load', () => {
    console.log('App loaded successfully')
  })
}

// Global error handlers
window.addEventListener('error', (event) => {
  console.error('Global error:', event.error)
})

window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled promise rejection:', event.reason)
})

const app = createApp(App)

// Register custom directives
app.directive('focus', focusDirective)
app.directive('click-outside', clickOutsideDirective)
app.directive('tooltip', tooltipDirective)

// Configure error handler
app.config.errorHandler = (err, instance, info) => {
  console.error('Vue error:', err)
  console.error('Error info:', info)
  // In production, you might want to send this to an error tracking service
}

// Performance tracking
app.config.performance = import.meta.env.DEV

app.use(createPinia())
app.use(router)

app.mount('#app')