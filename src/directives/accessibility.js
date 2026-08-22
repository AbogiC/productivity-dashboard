// Custom Vue directives for accessibility

export const focusDirective = {
  mounted(el) {
    el.focus()
  }
}

export const clickOutsideDirective = {
  mounted(el, binding) {
    el.clickOutsideEvent = function(event) {
      if (!(el === event.target || el.contains(event.target))) {
        binding.value(event)
      }
    }
    document.addEventListener('click', el.clickOutsideEvent)
  },
  unmounted(el) {
    document.removeEventListener('click', el.clickOutsideEvent)
  }
}

export const tooltipDirective = {
  mounted(el, binding) {
    el.setAttribute('data-bs-toggle', 'tooltip')
    el.setAttribute('title', binding.value)
  },
  updated(el, binding) {
    el.setAttribute('title', binding.value)
  }
}