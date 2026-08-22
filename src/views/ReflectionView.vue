<template>
  <div class="reflection-view">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h1 class="h3 mb-0">Daily Reflection</h1>
      <div v-if="reflectionStore.streakDays > 0" class="d-flex align-items-center">
        <span class="badge bg-warning text-dark me-2">
          <i class="bi bi-fire me-1"></i>
          {{ reflectionStore.streakDays }} day streak
        </span>
      </div>
    </div>

    <!-- Reflection Form or Today's Reflection -->
    <div class="row g-4">
      <div class="col-lg-8">
        <div class="app-card">
          <template v-if="!reflectionStore.hasTodayReflection">
            <h2 class="h5 fw-bold mb-4">
              <i class="bi bi-journal-plus me-2"></i>
              Today's Reflection
            </h2>
            <form @submit.prevent="saveReflection">
              <!-- Mood Selector -->
              <div class="mb-4">
                <label class="form-label fw-semibold">How are you feeling today?</label>
                <div class="d-flex flex-wrap gap-2">
                  <button 
                    v-for="mood in moods" 
                    :key="mood.value"
                    type="button"
                    class="btn mood-button"
                    :class="{ 'btn-primary': reflectionForm.mood === mood.value, 'btn-outline-secondary': reflectionForm.mood !== mood.value }"
                    @click="reflectionForm.mood = mood.value"
                  >
                    <span class="mood-emoji">{{ mood.emoji }}</span>
                    <span class="mood-label">{{ mood.label }}</span>
                  </button>
                </div>
              </div>

              <!-- Reflection Questions -->
              <div class="reflection-questions">
                <div class="mb-3">
                  <label class="form-label fw-semibold">
                    <i class="bi bi-sun me-2 text-warning"></i>
                    What went well today?
                  </label>
                  <textarea 
                    v-model="reflectionForm.highlights" 
                    class="form-control app-input" 
                    rows="3"
                    placeholder="Write about the positive moments..."
                  ></textarea>
                </div>

                <div class="mb-3">
                  <label class="form-label fw-semibold">
                    <i class="bi bi-cloud-rain me-2 text-secondary"></i>
                    What was difficult?
                  </label>
                  <textarea 
                    v-model="reflectionForm.challenges" 
                    class="form-control app-input" 
                    rows="3"
                    placeholder="Write about challenges you faced..."
                  ></textarea>
                </div>

                <div class="mb-3">
                  <label class="form-label fw-semibold">
                    <i class="bi bi-trophy me-2 text-success"></i>
                    What did you accomplish?
                  </label>
                  <textarea 
                    v-model="reflectionForm.achievements" 
                    class="form-control app-input" 
                    rows="3"
                    placeholder="List your achievements..."
                  ></textarea>
                </div>

                <div class="mb-3">
                  <label class="form-label fw-semibold">
                    <i class="bi bi-heart me-2 text-danger"></i>
                    What are you grateful for?
                  </label>
                  <textarea 
                    v-model="reflectionForm.gratitude" 
                    class="form-control app-input" 
                    rows="3"
                    placeholder="Write about what you're grateful for..."
                  ></textarea>
                </div>

                <div class="mb-3">
                  <label class="form-label fw-semibold">
                    <i class="bi bi-book me-2 text-info"></i>
                    What did you learn?
                  </label>
                  <textarea 
                    v-model="reflectionForm.lessons" 
                    class="form-control app-input" 
                    rows="3"
                    placeholder="Write about lessons learned..."
                  ></textarea>
                </div>

                <div class="mb-3">
                  <label class="form-label fw-semibold">
                    <i class="bi bi-arrow-right-circle me-2 text-primary"></i>
                    What do you want to accomplish tomorrow?
                  </label>
                  <textarea 
                    v-model="reflectionForm.tomorrowGoals" 
                    class="form-control app-input" 
                    rows="3"
                    placeholder="Set goals for tomorrow..."
                  ></textarea>
                </div>

                <div class="mb-3">
                  <label class="form-label fw-semibold">
                    <i class="bi bi-chat-square-text me-2"></i>
                    Additional thoughts
                  </label>
                  <textarea 
                    v-model="reflectionForm.notes" 
                    class="form-control app-input" 
                    rows="3"
                    placeholder="Any other thoughts or notes..."
                  ></textarea>
                </div>
              </div>

              <button type="submit" class="btn app-btn app-btn-primary">
                <i class="bi bi-check-circle me-2"></i>
                Save Reflection
              </button>
            </form>
          </template>

          <!-- Today's Reflection Display -->
          <template v-else>
            <div class="d-flex justify-content-between align-items-start mb-4">
              <h2 class="h5 fw-bold mb-0">
                <i class="bi bi-journal-check me-2 text-success"></i>
                Today's Reflection
              </h2>
              <div class="d-flex gap-2">
                <button class="btn btn-sm btn-outline-primary" @click="editReflection">
                  <i class="bi bi-pencil me-2"></i>Edit
                </button>
                <button class="btn btn-sm btn-outline-danger" @click="confirmDelete">
                  <i class="bi bi-trash me-2"></i>Delete
                </button>
              </div>
            </div>

            <div class="text-center mb-4">
              <div class="display-1 mb-2">{{ reflectionStore.todayReflection.mood?.split(' ')[0] }}</div>
              <span class="badge bg-primary">{{ reflectionStore.todayReflection.mood }}</span>
            </div>

            <div class="reflection-display">
              <div v-if="reflectionStore.todayReflection.highlights" class="mb-3">
                <h6 class="fw-bold text-warning mb-2">What went well</h6>
                <p class="text-muted">{{ reflectionStore.todayReflection.highlights }}</p>
              </div>

              <div v-if="reflectionStore.todayReflection.challenges" class="mb-3">
                <h6 class="fw-bold text-secondary mb-2">What was difficult</h6>
                <p class="text-muted">{{ reflectionStore.todayReflection.challenges }}</p>
              </div>

              <div v-if="reflectionStore.todayReflection.achievements" class="mb-3">
                <h6 class="fw-bold text-success mb-2">Accomplishments</h6>
                <p class="text-muted">{{ reflectionStore.todayReflection.achievements }}</p>
              </div>

              <div v-if="reflectionStore.todayReflection.gratitude" class="mb-3">
                <h6 class="fw-bold text-danger mb-2">Gratitude</h6>
                <p class="text-muted">{{ reflectionStore.todayReflection.gratitude }}</p>
              </div>

              <div v-if="reflectionStore.todayReflection.lessons" class="mb-3">
                <h6 class="fw-bold text-info mb-2">Lessons learned</h6>
                <p class="text-muted">{{ reflectionStore.todayReflection.lessons }}</p>
              </div>

              <div v-if="reflectionStore.todayReflection.tomorrowGoals" class="mb-3">
                <h6 class="fw-bold text-primary mb-2">Tomorrow's goals</h6>
                <p class="text-muted">{{ reflectionStore.todayReflection.tomorrowGoals }}</p>
              </div>
            </div>
          </template>
        </div>
      </div>

      <!-- Reflection History Sidebar -->
      <div class="col-lg-4">
        <div class="app-card">
          <h3 class="h6 fw-bold mb-4">REFLECTION HISTORY</h3>
          
          <!-- Mood Stats -->
          <div class="mb-4">
            <h6 class="text-muted mb-3">Mood Statistics</h6>
            <div v-for="(count, mood) in reflectionStore.moodStats" :key="mood" class="mb-2">
              <div class="d-flex justify-content-between align-items-center mb-1">
                <small>{{ mood }}</small>
                <small class="text-muted">{{ count }}</small>
              </div>
              <div class="progress" style="height: 6px;">
                <div 
                  class="progress-bar bg-primary" 
                  :style="{ width: getMoodPercentage(count) + '%' }"
                ></div>
              </div>
            </div>
          </div>

          <!-- History List -->
          <div v-if="reflectionStore.reflectionHistory.length === 0" class="text-center py-4">
            <i class="bi bi-journal-x display-4 text-muted d-block mb-3"></i>
            <p class="text-muted mb-0">No past reflections</p>
          </div>

          <div v-else>
            <div 
              v-for="reflection in reflectionStore.reflectionHistory.slice(0, 10)" 
              :key="reflection.id"
              class="history-item p-2 mb-2 rounded"
            >
              <div class="d-flex justify-content-between align-items-center">
                <div>
                  <div class="small fw-semibold">{{ reflection.mood }}</div>
                  <div class="text-muted small">{{ formatDate(reflection.date) }}</div>
                </div>
                <div class="text-muted small">
                  {{ getReflectionLength(reflection) }} words
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <ConfirmModal 
      modal-id="deleteReflectionModal"
      title="Delete Reflection"
      message="Are you sure you want to delete today's reflection?"
      confirm-text="Delete"
      @confirm="deleteReflection"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useReflectionStore } from '../stores/reflectionStore'
import ConfirmModal from '../components/common/ConfirmModal.vue'
import { Modal } from 'bootstrap'

const reflectionStore = useReflectionStore()
const isEditing = ref(false)
let deleteModal = null

const moods = [
  { emoji: '😄', label: 'Excellent', value: '😄 Excellent' },
  { emoji: '🙂', label: 'Good', value: '🙂 Good' },
  { emoji: '😐', label: 'Okay', value: '😐 Okay' },
  { emoji: '😔', label: 'Difficult', value: '😔 Difficult' },
  { emoji: '😞', label: 'Very difficult', value: '😞 Very difficult' }
]

const reflectionForm = ref({
  mood: '🙂 Good',
  highlights: '',
  challenges: '',
  achievements: '',
  gratitude: '',
  lessons: '',
  tomorrowGoals: '',
  notes: ''
})

onMounted(() => {
  deleteModal = new Modal(document.getElementById('deleteReflectionModal'))
  
  // Initialize form with today's reflection if it exists
  if (reflectionStore.todayReflection) {
    populateForm(reflectionStore.todayReflection)
  }
})

function populateForm(reflection) {
  reflectionForm.value = {
    mood: reflection.mood || '🙂 Good',
    highlights: reflection.highlights || '',
    challenges: reflection.challenges || '',
    achievements: reflection.achievements || '',
    gratitude: reflection.gratitude || '',
    lessons: reflection.lessons || '',
    tomorrowGoals: reflection.tomorrowGoals || '',
    notes: reflection.notes || ''
  }
}

function saveReflection() {
  if (reflectionStore.hasTodayReflection && !isEditing.value) {
    return
  }
  
  if (isEditing.value) {
    reflectionStore.updateReflection(reflectionStore.todayReflection.id, reflectionForm.value)
    isEditing.value = false
  } else {
    reflectionStore.addReflection(reflectionForm.value)
  }
}

function editReflection() {
  isEditing.value = true
  populateForm(reflectionStore.todayReflection)
}

function confirmDelete() {
  deleteModal.show()
}

function deleteReflection() {
  if (reflectionStore.todayReflection) {
    reflectionStore.deleteReflection(reflectionStore.todayReflection.id)
  }
}

function getMoodPercentage(count) {
  const total = reflectionStore.reflections.length
  if (total === 0) return 0
  return (count / total) * 100
}

function getReflectionLength(reflection) {
  const text = [
    reflection.highlights,
    reflection.challenges,
    reflection.achievements,
    reflection.gratitude,
    reflection.lessons,
    reflection.tomorrowGoals,
    reflection.notes
  ].join(' ')
  
  return text.split(/\s+/).filter(word => word.length > 0).length
}

function formatDate(date) {
  return new Date(date).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })
}
</script>

<style scoped>
.mood-button {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0.75rem 1rem;
  min-width: 100px;
  transition: all 0.2s ease;
}

.mood-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.mood-emoji {
  font-size: 2rem;
  margin-bottom: 0.25rem;
}

.mood-label {
  font-size: 0.875rem;
  font-weight: 500;
}

.history-item {
  background: var(--app-bg);
  transition: background-color 0.2s ease;
}

.history-item:hover {
  background: var(--app-border);
}
</style>