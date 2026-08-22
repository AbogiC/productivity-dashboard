// Storage service - abstraction layer for localStorage
// This allows easy switching to a backend API later

const STORAGE_PREFIX = 'productivity_app_'

class StorageService {
  constructor() {
    this.storage = window.localStorage
  }

  getItem(key) {
    try {
      const item = this.storage.getItem(STORAGE_PREFIX + key)
      return item ? JSON.parse(item) : null
    } catch (error) {
      console.error(`Error getting item ${key} from storage:`, error)
      return null
    }
  }

  setItem(key, value) {
    try {
      this.storage.setItem(STORAGE_PREFIX + key, JSON.stringify(value))
      return true
    } catch (error) {
      console.error(`Error setting item ${key} in storage:`, error)
      return false
    }
  }

  removeItem(key) {
    try {
      this.storage.removeItem(STORAGE_PREFIX + key)
      return true
    } catch (error) {
      console.error(`Error removing item ${key} from storage:`, error)
      return false
    }
  }

  clear() {
    try {
      const keys = Object.keys(this.storage)
      keys.forEach(key => {
        if (key.startsWith(STORAGE_PREFIX)) {
          this.storage.removeItem(key)
        }
      })
      return true
    } catch (error) {
      console.error('Error clearing storage:', error)
      return false
    }
  }

  // Export all app data as JSON
  exportData() {
    const data = {}
    const keys = Object.keys(this.storage)
    keys.forEach(key => {
      if (key.startsWith(STORAGE_PREFIX)) {
        const dataKey = key.replace(STORAGE_PREFIX, '')
        data[dataKey] = this.getItem(dataKey)
      }
    })
    return JSON.stringify(data, null, 2)
  }

  // Import data from JSON
  importData(jsonData) {
    try {
      const data = JSON.parse(jsonData)
      Object.keys(data).forEach(key => {
        this.setItem(key, data[key])
      })
      return true
    } catch (error) {
      console.error('Error importing data:', error)
      return false
    }
  }
}

export const storageService = new StorageService()