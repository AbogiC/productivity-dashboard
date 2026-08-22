import { ref, onMounted, onUnmounted } from 'vue'

// Reactive breakpoint detection
export function useBreakpoints() {
  const isMobile = ref(false)
  const isTablet = ref(false)
  const isDesktop = ref(false)
  const screenWidth = ref(typeof window !== 'undefined' ? window.innerWidth : 0)

  function updateBreakpoints() {
    screenWidth.value = window.innerWidth
    isMobile.value = window.innerWidth < 768
    isTablet.value = window.innerWidth >= 768 && window.innerWidth < 992
    isDesktop.value = window.innerWidth >= 992
  }

  onMounted(() => {
    updateBreakpoints()
    window.addEventListener('resize', updateBreakpoints)
  })

  onUnmounted(() => {
    window.removeEventListener('resize', updateBreakpoints)
  })

  return {
    isMobile,
    isTablet,
    isDesktop,
    screenWidth
  }
}

// Touch device detection
export function isTouchDevice() {
  return typeof window !== 'undefined' && window.matchMedia('(hover: none)').matches
}

// Mobile bottom navigation helper
export function useMobileNavigation() {
  const showBottomNav = ref(false)
  
  function checkMobile() {
    showBottomNav.value = window.innerWidth < 768
  }
  
  onMounted(() => {
    checkMobile()
    window.addEventListener('resize', checkMobile)
  })
  
  onUnmounted(() => {
    window.removeEventListener('resize', checkMobile)
  })
  
  return {
    showBottomNav
  }
}