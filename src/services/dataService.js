// Data service - handles data operations
// Currently uses storageService (localStorage)
// Can be swapped with API calls later

import { storageService } from './storageService'

class DataService {
  constructor() {
    this.storage = storageService
    this.initializeSampleData()
  }

  initializeSampleData() {
    // Check if app is already initialized
    if (this.storage.getItem('initialized')) {
      return
    }

    // Sample projects
    const sampleProjects = [
      {
        id: 'proj_1',
        name: 'Personal Website',
        description: 'Build and launch personal portfolio website',
        status: 'Active',
        priority: 'High',
        startDate: '2026-08-01',
        deadline: '2026-09-15',
        progress: 75,
        tasks: [
          {
            id: 'task_1',
            title: 'Design homepage',
            description: 'Create homepage design in Figma',
            status: 'Completed',
            priority: 'High',
            dueDate: '2026-08-10',
            dueTime: '14:00',
            tags: ['design', 'figma'],
            createdAt: '2026-08-01T10:00:00Z',
            updatedAt: '2026-08-09T15:30:00Z',
            completedAt: '2026-08-09T15:30:00Z'
          },
          {
            id: 'task_2',
            title: 'Develop homepage',
            description: 'Code the homepage with Vue.js',
            status: 'In Progress',
            priority: 'High',
            dueDate: '2026-08-20',
            dueTime: '17:00',
            tags: ['development', 'vue'],
            createdAt: '2026-08-10T09:00:00Z',
            updatedAt: '2026-08-15T11:00:00Z'
          },
          {
            id: 'task_3',
            title: 'Write blog section',
            description: 'Create blog functionality',
            status: 'Todo',
            priority: 'Medium',
            dueDate: '2026-08-25',
            dueTime: '12:00',
            tags: ['content', 'writing'],
            createdAt: '2026-08-11T09:00:00Z',
            updatedAt: '2026-08-11T09:00:00Z'
          }
        ],
        tags: ['portfolio', 'personal', 'web development'],
        createdAt: '2026-08-01T08:00:00Z',
        updatedAt: '2026-08-15T11:00:00Z'
      },
      {
        id: 'proj_2',
        name: 'Music Arrangement',
        description: 'Arrange and produce music compositions',
        status: 'Active',
        priority: 'Medium',
        startDate: '2026-07-15',
        deadline: '2026-09-30',
        progress: 40,
        tasks: [
          {
            id: 'task_4',
            title: 'Review music arrangement',
            description: 'Review and refine current arrangements',
            status: 'In Progress',
            priority: 'High',
            dueDate: '2026-08-22',
            dueTime: '10:00',
            tags: ['music', 'review'],
            createdAt: '2026-08-14T09:00:00Z',
            updatedAt: '2026-08-20T14:00:00Z'
          }
        ],
        tags: ['music', 'creative'],
        createdAt: '2026-07-15T08:00:00Z',
        updatedAt: '2026-08-20T14:00:00Z'
      },
      {
        id: 'proj_3',
        name: 'Client Presentation',
        description: 'Prepare presentation for client meeting',
        status: 'Planning',
        priority: 'High',
        startDate: '2026-08-18',
        deadline: '2026-08-28',
        progress: 20,
        tasks: [
          {
            id: 'task_5',
            title: 'Prepare client presentation',
            description: 'Create slides and talking points',
            status: 'In Progress',
            priority: 'Urgent',
            dueDate: '2026-08-25',
            dueTime: '09:00',
            tags: ['presentation', 'client'],
            createdAt: '2026-08-18T09:00:00Z',
            updatedAt: '2026-08-22T08:00:00Z'
          }
        ],
        tags: ['work', 'client'],
        createdAt: '2026-08-18T08:00:00Z',
        updatedAt: '2026-08-22T08:00:00Z'
      },
      {
        id: 'proj_4',
        name: 'Learning Vue.js',
        description: 'Master Vue.js and modern web development',
        status: 'Active',
        priority: 'Medium',
        startDate: '2026-06-01',
        deadline: '2026-12-31',
        progress: 65,
        tasks: [
          {
            id: 'task_6',
            title: 'Study Pinia',
            description: 'Learn Pinia state management',
            status: 'In Progress',
            priority: 'Medium',
            dueDate: '2026-08-23',
            dueTime: '15:00',
            tags: ['learning', 'pinia'],
            createdAt: '2026-08-20T09:00:00Z',
            updatedAt: '2026-08-21T16:00:00Z'
          },
          {
            id: 'task_7',
            title: 'Build practice project',
            description: 'Create a demo app with Vue 3',
            status: 'Todo',
            priority: 'Low',
            dueDate: '2026-08-29',
            dueTime: '13:00',
            tags: ['practice', 'vue'],
            createdAt: '2026-08-20T09:00:00Z',
            updatedAt: '2026-08-20T09:00:00Z'
          }
        ],
        tags: ['learning', 'development'],
        createdAt: '2026-06-01T08:00:00Z',
        updatedAt: '2026-08-21T16:00:00Z'
      }
    ]

    // Sample notes
    const sampleNotes = [
      {
        id: 'note_1',
        title: 'Project Ideas',
        content: '1. Build a mobile app for task management\n2. Create a music streaming service\n3. Develop an AI-powered note taking app',
        category: 'Ideas',
        tags: ['ideas', 'projects'],
        isPinned: true,
        isArchived: false,
        createdAt: '2026-08-15T10:00:00Z',
        updatedAt: '2026-08-21T09:00:00Z'
      },
      {
        id: 'note_2',
        title: 'Meeting Notes - Client',
        content: 'Discussed project requirements:\n- Need responsive design\n- Integration with existing CRM\n- Timeline: 2 months\n- Budget approved',
        category: 'Work',
        tags: ['meeting', 'client'],
        isPinned: false,
        isArchived: false,
        createdAt: '2026-08-20T14:00:00Z',
        updatedAt: '2026-08-20T14:00:00Z'
      },
      {
        id: 'note_3',
        title: 'Music Theory Notes',
        content: 'Key concepts to remember:\n- Circle of fifths\n- Chord progressions\n- Modal interchange\n- Voice leading',
        category: 'Learning',
        tags: ['music', 'theory'],
        isPinned: false,
        isArchived: false,
        createdAt: '2026-08-18T11:00:00Z',
        updatedAt: '2026-08-21T10:00:00Z'
      }
    ]

    // Sample reminders
    const sampleReminders = [
      {
        id: 'rem_1',
        title: 'Team meeting',
        description: 'Weekly team sync meeting',
        date: '2026-08-22',
        time: '10:00',
        priority: 'High',
        isCompleted: false,
        repeat: 'weekly',
        createdAt: '2026-08-20T09:00:00Z'
      },
      {
        id: 'rem_2',
        title: 'Call client',
        description: 'Discuss project progress with client',
        date: '2026-08-22',
        time: '15:00',
        priority: 'Urgent',
        isCompleted: false,
        repeat: 'none',
        createdAt: '2026-08-21T09:00:00Z'
      },
      {
        id: 'rem_3',
        title: 'Submit report',
        description: 'Submit monthly progress report',
        date: '2026-08-23',
        time: '17:00',
        priority: 'Medium',
        isCompleted: false,
        repeat: 'monthly',
        createdAt: '2026-08-21T10:00:00Z'
      }
    ]

    // Sample calendar events
    const sampleEvents = [
      {
        id: 'evt_1',
        title: 'Project Review',
        description: 'Review project progress with team',
        startDate: '2026-08-22',
        endDate: '2026-08-22',
        color: '#6366f1',
        category: 'Work',
        createdAt: '2026-08-20T09:00:00Z'
      },
      {
        id: 'evt_2',
        title: 'Client Meeting',
        description: 'Present project deliverables',
        startDate: '2026-08-25',
        endDate: '2026-08-25',
        color: '#ef4444',
        category: 'Meeting',
        createdAt: '2026-08-21T09:00:00Z'
      }
    ]

    // Save sample data
    this.storage.setItem('projects', sampleProjects)
    this.storage.setItem('notes', sampleNotes)
    this.storage.setItem('reminders', sampleReminders)
    this.storage.setItem('calendar_events', sampleEvents)
    this.storage.setItem('tasks', this.extractTasksFromProjects(sampleProjects))
    this.storage.setItem('reflections', [])
    this.storage.setItem('settings', {
      theme: 'light',
      widgets: {
        todayOverview: true,
        todayTasks: true,
        upcomingReminders: true,
        activeProjects: true,
        recentNotes: true,
        dailyReflection: true
      }
    })
    this.storage.setItem('initialized', true)
  }

  extractTasksFromProjects(projects) {
    const tasks = []
    projects.forEach(project => {
      if (project.tasks && project.tasks.length > 0) {
        project.tasks.forEach(task => {
          tasks.push({
            ...task,
            projectId: project.id,
            projectName: project.name
          })
        })
      }
    })
    return tasks
  }

  // Generic CRUD operations
  getCollection(name) {
    return this.storage.getItem(name) || []
  }

  getItem(name, id) {
    const collection = this.getCollection(name)
    return collection.find(item => item.id === id)
  }

  addItem(name, item) {
    const collection = this.getCollection(name)
    collection.push(item)
    this.storage.setItem(name, collection)
    return item
  }

  updateItem(name, id, updates) {
    const collection = this.getCollection(name)
    const index = collection.findIndex(item => item.id === id)
    if (index !== -1) {
      collection[index] = { ...collection[index], ...updates }
      this.storage.setItem(name, collection)
      return collection[index]
    }
    return null
  }

  deleteItem(name, id) {
    const collection = this.getCollection(name)
    const filtered = collection.filter(item => item.id !== id)
    this.storage.setItem(name, filtered)
    return true
  }
}

export const dataService = new DataService()