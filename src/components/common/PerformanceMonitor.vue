<template>
  <div v-if="isDev" class="performance-monitor position-fixed bottom-0 end-0 p-3 m-3 bg-dark text-light rounded shadow">
    <div class="d-flex justify-content-between align-items-center mb-2">
      <small class="fw-bold">Performance</small>
      <button class="btn btn-sm btn-link text-light p-0" @click="toggleMinimized">
        <i :class="`bi ${minimized ? 'bi-chevron-up' : 'bi-chevron-down'}`"></i>
      </button>
    </div>
    
    <div v-if="!minimized">
      <div class="mb-1">
        <small>FPS: {{ fps }}</small>
      </div>
      <div class="mb-1">
        <small>Memory: {{ memoryUsage }} MB</small>
      </div>
      <div class="mb-1">
        <small>DOM Nodes: {{ domNodes }}</small>
      </div>
      <div>
        <small>Load Time: {{ loadTime }}ms</small>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const isDev = import.meta.env.DEV
const minimized = ref(true)
const fps = ref(0)
const memoryUsage = ref(0)
const domNodes = ref(0)
const loadTime = ref(0)

let fpsInterval = null
let frameCount = 0
let lastTime = performance.now()

function toggleMinimized() {
  minimized.value = !minimized.value
}

function measureFPS() {
  frameCount++
  const currentTime = performance.now()
  const elapsed = currentTime - lastTime
  
  if (elapsed >= 1000) {
    fps.value = Math.round((frameCount * 1000) / elapsed)
    frameCount = 0
    lastTime = currentTime
    
    // Measure memory and DOM
    if (performance.memory) {
      memoryUsage.value = Math.round(performance.memory.usedJSHeapSize / (1024 * 1024))
    }
    domNodes.value = document.getElementsByTagName('*').length
  }
  
  fpsInterval = requestAnimationFrame(measureFPS)
}

onMounted(() => {
  loadTime.value = Math.round(performance.now())
  measureFPS()
})

onUnmounted(() => {
  if (fpsInterval) {
    cancelAnimationFrame(fpsInterval)
  }
})
</script>

<style scoped>
.performance-monitor {
  z-index: 9999;
  font-size: 0.75rem;
  opacity: 0.9;
}
</style>