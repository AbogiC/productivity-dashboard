<template>
  <div class="notes-view">
    <div class="row g-0" style="height: calc(100vh - 100px);">
      <!-- Notes Sidebar -->
      <div class="col-md-4 col-lg-3 border-end d-flex flex-column">
        <div class="p-3 border-bottom">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h1 class="h5 mb-0">Notes</h1>
            <button class="btn btn-sm app-btn app-btn-primary" @click="createNewNote">
              <i class="bi bi-plus-lg"></i>
            </button>
          </div>
          
          <div class="mb-3">
            <div class="input-group">
              <span class="input-group-text bg-transparent">
                <i class="bi bi-search"></i>
              </span>
              <input 
                v-model="searchTerm" 
                type="text" 
                class="form-control app-input" 
                placeholder="Search notes..."
              >
            </div>
          </div>
          
          <div class="d-flex gap-2 flex-wrap">
            <select v-model="categoryFilter" class="form-select form-select-sm app-input" style="width: auto;">
              <option value="All">All Categories</option>
              <option v-for="category in noteStore.categories" :key="category" :value="category">
                {{ category }}
              </option>
            </select>
            
            <select v-model="tagFilter" class="form-select form-select-sm app-input" style="width: auto;">
              <option value="All">All Tags</option>
              <option v-for="tag in noteStore.allTags" :key="tag" :value="tag">
                {{ tag }}
              </option>
            </select>
          </div>
        </div>
        
        <!-- Notes List -->
        <div class="flex-grow-1 overflow-auto">
          <div v-if="filteredNotes.length === 0" class="p-4 text-center text-muted">
            <i class="bi bi-journal-text display-4 d-block mb-3"></i>
            <p>No notes found</p>
          </div>
          
          <div v-else>
            <div 
              v-for="note in filteredNotes" 
              :key="note.id"
              class="note-list-item p-3 border-bottom cursor-pointer"
              :class="{ 'active': noteStore.selectedNoteId === note.id }"
              @click="selectNote(note)"
            >
              <div class="d-flex justify-content-between align-items-start">
                <h3 class="h6 mb-1 text-truncate">{{ note.title }}</h3>
                <div class="d-flex gap-1">
                  <i v-if="note.isPinned" class="bi bi-pin-angle-fill text-warning small"></i>
                  <i v-if="note.isArchived" class="bi bi-archive text-muted small"></i>
                </div>
              </div>
              <p class="small text-muted mb-2 text-truncate">{{ note.content }}</p>
              <div class="d-flex justify-content-between align-items-center">
                <span class="badge bg-secondary">{{ note.category }}</span>
                <small class="text-muted">{{ formatDate(note.updatedAt) }}</small>
              </div>
            </div>
          </div>
        </div>
        
        <!-- View Archived Toggle -->
        <div class="p-2 border-top">
          <button class="btn btn-link btn-sm w-100 text-decoration-none" @click="showArchived = !showArchived">
            <i :class="`bi ${showArchived ? 'bi-arrow-left' : 'bi-archive'} me-2`"></i>
            {{ showArchived ? 'Back to Notes' : 'View Archived' }}
          </button>
        </div>
      </div>
      
      <!-- Note Editor -->
      <div class="col-md-8 col-lg-9 d-flex flex-column">
        <div v-if="!noteStore.selectedNote" class="flex-grow-1 d-flex align-items-center justify-content-center">
          <div class="text-center text-muted">
            <i class="bi bi-journal-text display-1 d-block mb-3"></i>
            <h3 class="h5">Select a note or create a new one</h3>
            <button class="btn app-btn app-btn-primary mt-3" @click="createNewNote">
              <i class="bi bi-plus-circle me-2"></i>New Note
            </button>
          </div>
        </div>
        
        <div v-else class="d-flex flex-column h-100">
          <!-- Editor Header -->
          <div class="p-3 border-bottom d-flex justify-content-between align-items-center">
            <input 
              v-model="noteStore.selectedNote.title"
              class="form-control-plaintext h4 mb-0"
              placeholder="Note title"
              @input="updateNoteTitle"
            >
            <div class="d-flex gap-2">
              <button 
                class="btn btn-sm btn-outline-warning" 
                :title="noteStore.selectedNote.isPinned ? 'Unpin' : 'Pin'"
                @click="togglePin"
              >
                <i :class="`bi ${noteStore.selectedNote.isPinned ? 'bi-pin-angle-fill' : 'bi-pin-angle'}`"></i>
              </button>
              <button 
                class="btn btn-sm btn-outline-secondary" 
                :title="noteStore.selectedNote.isArchived ? 'Unarchive' : 'Archive'"
                @click="toggleArchive"
              >
                <i :class="`bi ${noteStore.selectedNote.isArchived ? 'bi-archive-fill' : 'bi-archive'}`"></i>
              </button>
              <button class="btn btn-sm btn-outline-danger" @click="confirmDelete">
                <i class="bi bi-trash"></i>
              </button>
            </div>
          </div>
          
          <!-- Editor Body -->
          <div class="p-3 flex-grow-1 overflow-auto">
            <div class="mb-3 d-flex gap-2">
              <select v-model="noteStore.selectedNote.category" class="form-select form-select-sm app-input" style="width: auto;">
                <option v-for="category in noteStore.categories" :key="category" :value="category">
                  {{ category }}
                </option>
                <option value="General">General</option>
                <option value="Personal">Personal</option>
                <option value="Work">Work</option>
                <option value="Ideas">Ideas</option>
                <option value="Learning">Learning</option>
              </select>
              
              <div class="flex-grow-1">
                <div class="d-flex gap-2 align-items-center">
                  <span v-for="tag in noteStore.selectedNote.tags" :key="tag" class="badge bg-primary">
                    {{ tag }}
                    <button class="btn-close btn-close-white ms-1" style="font-size: 0.5rem;" @click="removeTag(tag)"></button>
                  </span>
                  <input 
                    v-model="newTag"
                    class="form-control form-control-sm app-input" 
                    style="width: 100px;"
                    placeholder="Add tag"
                    @keydown.enter.prevent="addTag"
                  >
                </div>
              </div>
            </div>
            
            <textarea 
              v-model="noteStore.selectedNote.content"
              class="form-control app-input note-content"
              placeholder="Write your note here..."
              rows="15"
              @input="updateNoteContent"
            ></textarea>
          </div>
          
          <!-- Editor Footer -->
          <div class="p-3 border-top d-flex justify-content-between align-items-center">
            <small class="text-muted">
              Last updated: {{ formatDateTime(noteStore.selectedNote.updatedAt) }}
            </small>
            <span class="badge bg-light text-dark">
              {{ noteStore.selectedNote.content.length }} characters
            </span>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Delete Confirmation Modal -->
    <ConfirmModal 
      modal-id="deleteNoteModal"
      title="Delete Note"
      :message="`Are you sure you want to delete "${noteStore.selectedNote?.title}"?`"
      confirm-text="Delete"
      @confirm="deleteNote"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useNoteStore } from '../stores/noteStore'
import ConfirmModal from '../components/common/ConfirmModal.vue'
import { Modal } from 'bootstrap'

const noteStore = useNoteStore()
const searchTerm = ref('')
const categoryFilter = ref('All')
const tagFilter = ref('All')
const showArchived = ref(false)
const newTag = ref('')
let deleteModal = null

const filteredNotes = computed(() => {
  return noteStore.searchNotes(searchTerm.value, {
    category: categoryFilter.value,
    tag: tagFilter.value,
    showArchived: showArchived.value
  })
})

onMounted(() => {
  deleteModal = new Modal(document.getElementById('deleteNoteModal'))
})

function createNewNote() {
  const note = noteStore.addNote({
    title: 'Untitled Note',
    content: '',
    category: 'General',
    tags: []
  })
  noteStore.selectNote(note.id)
}

function selectNote(note) {
  noteStore.selectNote(note.id)
}

function updateNoteTitle() {
  if (noteStore.selectedNote) {
    noteStore.updateNote(noteStore.selectedNote.id, {
      title: noteStore.selectedNote.title
    })
  }
}

function updateNoteContent() {
  if (noteStore.selectedNote) {
    noteStore.updateNote(noteStore.selectedNote.id, {
      content: noteStore.selectedNote.content
    })
  }
}

function togglePin() {
  if (noteStore.selectedNote) {
    noteStore.togglePin(noteStore.selectedNote.id)
  }
}

function toggleArchive() {
  if (noteStore.selectedNote) {
    noteStore.toggleArchive(noteStore.selectedNote.id)
  }
}

function addTag() {
  const tag = newTag.value.trim()
  if (tag && noteStore.selectedNote && !noteStore.selectedNote.tags.includes(tag)) {
    const updatedTags = [...noteStore.selectedNote.tags, tag]
    noteStore.updateNote(noteStore.selectedNote.id, { tags: updatedTags })
  }
  newTag.value = ''
}

function removeTag(tag) {
  if (noteStore.selectedNote) {
    const updatedTags = noteStore.selectedNote.tags.filter(t => t !== tag)
    noteStore.updateNote(noteStore.selectedNote.id, { tags: updatedTags })
  }
}

function confirmDelete() {
  if (noteStore.selectedNote) {
    deleteModal.show()
  }
}

function deleteNote() {
  if (noteStore.selectedNote) {
    noteStore.deleteNote(noteStore.selectedNote.id)
  }
}

function formatDate(date) {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric'
  })
}

function formatDateTime(date) {
  return new Date(date).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  })
}
</script>

<style scoped>
.note-list-item {
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.note-list-item:hover {
  background-color: var(--app-bg);
}

.note-list-item.active {
  background-color: var(--app-primary);
  color: white;
}

.note-list-item.active .text-muted,
.note-list-item.active .small {
  color: rgba(255, 255, 255, 0.8) !important;
}

.note-content {
  border: none;
  resize: none;
  font-size: 1rem;
  line-height: 1.6;
}

.note-content:focus {
  box-shadow: none;
}
</style>