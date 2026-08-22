// Accessibility utilities

// Focus trap for modals
export function trapFocus(element) {
  const focusableElements = element.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  )
  const firstFocusable = focusableElements[0]
  const lastFocusable = focusableElements[focusableElements.length - 1]

  element.addEventListener('keydown', function(e) {
    if (e.key === 'Tab') {
      if (e.shiftKey) {
        if (document.activeElement === firstFocusable) {
          lastFocusable.focus()
          e.preventDefault()
        }
      } else {
        if (document.activeElement === lastFocusable) {
          firstFocusable.focus()
          e.preventDefault()
        }
      }
    }
  })
}

// Announce to screen readers
export function announce(message, priority = 'polite') {
  const announcer = document.createElement('div')
  announcer.setAttribute('aria-live', priority)
  announcer.setAttribute('aria-atomic', 'true')
  announcer.classList.add('visually-hidden')
  announcer.textContent = message
  document.body.appendChild(announcer)
  
  setTimeout(() => {
    document.body.removeChild(announcer)
  }, 1000)
}

// Handle keyboard shortcuts (returns cleanup function)
export function handleKeyboardShortcuts(shortcuts) {
  function keyDownHandler(event) {
    const key = event.key.toLowerCase()
    const ctrl = event.ctrlKey || event.metaKey
    const shift = event.shiftKey
    const alt = event.altKey

    Object.entries(shortcuts).forEach(([shortcut, handler]) => {
      const parts = shortcut.toLowerCase().split('+')
      const shortcutKey = parts[parts.length - 1]
      const needsCtrl = parts.includes('ctrl')
      const needsShift = parts.includes('shift')
      const needsAlt = parts.includes('alt')

      if (
        key === shortcutKey &&
        ctrl === needsCtrl &&
        shift === needsShift &&
        alt === needsAlt
      ) {
        event.preventDefault()
        handler(event)
      }
    })
  }

  window.addEventListener('keydown', keyDownHandler)
  
  // Return cleanup function
  return () => {
    window.removeEventListener('keydown', keyDownHandler)
  }
}

// Vue composable for keyboard shortcuts
export function useKeyboardShortcuts(shortcuts) {
  if (typeof window === 'undefined') return

  let cleanup = null

  const setup = () => {
    cleanup = handleKeyboardShortcuts(shortcuts)
  }

  const teardown = () => {
    if (cleanup) {
      cleanup()
      cleanup = null
    }
  }

  // Auto-setup if in Vue context (this won't work without Vue lifecycle)
  // Instead, export functions that can be called manually
  
  return {
    setup,
    teardown
  }
}

// Generate unique IDs for accessibility
export function generateA11yId(prefix = 'a11y') {
  return `${prefix}_${Math.random().toString(36).substr(2, 9)}`
}

// Check if element is visible
export function isElementVisible(element) {
  if (!element) return false
  const rect = element.getBoundingClientRect()
  return (
    rect.top >= 0 &&
    rect.left >= 0 &&
    rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
    rect.right <= (window.innerWidth || document.documentElement.clientWidth)
  )
}

// Scroll element into view with offset
export function scrollIntoViewWithOffset(element, offset = 0) {
  if (!element) return
  const elementPosition = element.getBoundingClientRect().top
  const offsetPosition = elementPosition + window.pageYOffset - offset
  window.scrollTo({
    top: offsetPosition,
    behavior: 'smooth'
  })
}