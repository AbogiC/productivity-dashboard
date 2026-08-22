<template>
  <div class="app-card">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h3 class="h6 fw-bold mb-0">RECENT NOTES</h3>
      <RouterLink to="/notes" class="btn btn-sm btn-outline-primary">View All</RouterLink>
    </div>
    
    <div v-if="notes.length === 0" class="text-center py-4">
      <i class="bi bi-journal-text display-4 text-muted"></i>
      <p class="text-muted mt-3">No notes yet</p>
    </div>
    
    <div v-else>
      <div v-for="note in notes.slice(0, 3)" :key="note.id" 
           class="p-3 border-bottom">
        <div class="d-flex justify-content-between align-items-start">
          <div>
            <h4 class="h6 fw-bold mb-1">{{ note.title }}</h4>
            <p class="small text-muted mb-2">{{ note.content.substring(0, 100) }}...</p>
          </div>
          <i v-if="note.isPinned" class="bi bi-pin-angle-fill text-warning"></i>
        </div>
        <div class="d-flex gap-2">
          <span v-for="tag in note.tags.slice(0, 3)" :key="tag" class="badge bg-secondary">
            {{ tag }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useNoteStore } from '../../stores/noteStore'

const noteStore = useNoteStore()

const notes = computed(() => noteStore.recentNotes)
</script>