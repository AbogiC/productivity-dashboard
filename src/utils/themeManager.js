export class ThemeManager {
  constructor() {
    this.theme = localStorage.getItem('theme') || 'light'
    this.systemTheme = this.detectSystemTheme()
    this.applyTheme(this.theme)
  }

  detectSystemTheme() {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark'
    }
    return 'light'
  }

  applyTheme(theme) {
    this.theme = theme
    
    if (theme === 'system') {
      theme = this.systemTheme
    }
    
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('theme', this.theme)
    
    // Update meta theme-color
    const metaThemeColor = document.querySelector('meta[name="theme-color"]')
    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', theme === 'dark' ? '#0f172a' : '#ffffff')
    }
    
    // Dispatch event for components to react
    window.dispatchEvent(new CustomEvent('themechange', { detail: { theme } }))
    
    return theme
  }

  toggleTheme() {
    const newTheme = this.theme === 'light' ? 'dark' : 'light'
    return this.applyTheme(newTheme)
  }

  setTheme(theme) {
    return this.applyTheme(theme)
  }

  getCurrentTheme() {
    return this.theme
  }

  getEffectiveTheme() {
    return this.theme === 'system' ? this.systemTheme : this.theme
  }

  listenForSystemChanges() {
    if (window.matchMedia) {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
        this.systemTheme = e.matches ? 'dark' : 'light'
        if (this.theme === 'system') {
          this.applyTheme('system')
        }
      })
    }
  }
}

export const themeManager = new ThemeManager()