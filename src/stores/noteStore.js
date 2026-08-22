import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { dataService } from '../services/dataService'

export const useNoteStore = defineStore('notes', () => {
  const notes = ref(dataService.getCollection('notes'))
  const loading = ref(false)
  const error = ref(null)
  const selectedNoteId = ref(null)

  // Getters
  const recentNotes = computed(() => {
    return [...notes.value]
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
      .filter(note => !note.isArchived)
      .slice(0, 5)
  })

  const pinnedNotes = computed(() => {
    return notes.value.filter(note => note.isPinned && !note.isArchived)
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
  })

  const activeNotes = computed(() => {
    return notes.value.filter(note => !note.isArchived)
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
  })

  const archivedNotes = computed(() => {
    return notes.value.filter(note => note.isArchived)
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
  })

  const categories = computed(() => {
    const cats = new Set(notes.value.map(note => note.category))
    return Array.from(cats)
  })

  const allTags = computed(() => {
    const tags = new Set()
    notes.value.forEach(note => {
      note.tags?.forEach(tag => tags.add(tag))
    })
    return Array.from(tags)
  })

  const selectedNote = computed(() => {
    return notes.value.find(note => note.id === selectedNoteId.value)
  })

  // Actions
  function getNoteById(id) {
    return notes.value.find(note => note.id === id)
  }

  function selectNote(id) {
    selectedNoteId.value = id
  }

  function addNote(note) {
    loading.value = true
    error.value = null
    
    try {
      const newNote = {
        id: `note_${Date.now()}`,
        title: 'Untitled Note',
        content: '',
        category: 'General',
        tags: [],
        isPinned: false,
        isArchived: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        ...note
      }
      
      dataService.addItem('notes', newNote)
      notes.value.push(newNote)
      selectedNoteId.value = newNote.id
      
      return newNote
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  function updateNote(id, updates) {
    loading.value = true
    error.value = null
    
    try {
      const updatedNote = dataService.updateItem('notes', id, {
        ...updates,
        updatedAt: new Date().toISOString()
      })
      
      const index = notes.value.findIndex(note => note.id === id)
      if (index !== -1 && updatedNote) {
        notes.value[index] = updatedNote
      }
      
      return updatedNote
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  function deleteNote(id) {
    loading.value = true
    error.value = null
    
    try {
      dataService.deleteItem('notes', id)
      notes.value = notes.value.filter(note => note.id !== id)
      
      if (selectedNoteId.value === id) {
        selectedNoteId.value = null
      }
      
      return true
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  function togglePin(id) {
    const note = getNoteById(id)
    if (note) {
      updateNote(id, { isPinned: !note.isPinned })
    }
  }

  function toggleArchive(id) {
    const note = getNoteById(id)
    if (note) {
      updateNote(id, { isArchived: !note.isArchived })
    }
  }

  function searchNotes(searchTerm, filters = {}) {
    let filtered = [...notes.value]
    
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase()
      filtered = filtered.filter(note => 
        note.title.toLowerCase().includes(searchLower) ||
        note.content.toLowerCase().includes(searchLower) ||
        note.tags?.some(tag => tag.toLowerCase().includes(searchLower))
      )
    }
    
    if (filters.category && filters.category !== 'All') {
      filtered = filtered.filter(note => note.category === filters.category)
    }
    
    if (filters.tag && filters.tag !== 'All') {
      filtered = filtered.filter(note => note.tags?.includes(filters.tag))
    }
    
    if (filters.showArchived) {
      filtered = filtered.filter(note => note.isArchived)
    } else {
      filtered = filtered.filter(note => !note.isArchived)
    }
    
    // Sort: pinned first, then by updated date
    filtered.sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1
      if (!a.isPinned && b.isPinned) return 1
      return new Date(b.updatedAt) - new Date(a.updatedAt)
    })
    
    return filtered
  }

  return {
    notes,
    loading,
    error,
    selectedNoteId,
    selectedNote,
    recentNotes,
    pinnedNotes,
    activeNotes,
    archivedNotes,
    categories,
    allTags,
    getNoteById,
    selectNote,
    addNote,
    updateNote,
    deleteNote,
    togglePin,
    toggleArchive,
    searchNotes
  }
})