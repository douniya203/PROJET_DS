<template>
  <div v-if="modelValue" class="modal-overlay" @click="handleClose">
    <div class="modal-container" @click.stop>
      <div class="modal-header">
        <h2>
          <FolderPlus v-if="!project" :size="24" />
          <Edit v-else :size="24" />
          {{ project ? 'Modifier le projet' : 'Créer un projet' }}
        </h2>
        <button class="btn-close" @click="handleClose">
          <X :size="24" />
        </button>
      </div>

      <form class="modal-body" @submit.prevent="handleSubmit">
        <div class="form-group">
          <label>
            <Type :size="16" />
            Nom du projet *
          </label>
          <input 
            v-model="formData.name" 
            required 
            placeholder="Ex: Mon super projet"
            autofocus
          />
        </div>

        <div class="form-group">
          <label>
            <FileText :size="16" />
            Description
          </label>
          <textarea 
            v-model="formData.description" 
            placeholder="Description du projet..." 
            rows="4"
          ></textarea>
        </div>

        <div class="form-group">
          <label>
            <Palette :size="16" />
            Couleur *
          </label>
          <div class="color-picker-wrapper">
            <input type="color" v-model="formData.color" />
            <span class="color-value">{{ formData.color }}</span>
          </div>
        </div>

        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" @click="handleClose">
            <X :size="16" />
            Annuler
          </button>
          <button type="submit" class="btn btn-primary">
            <Check :size="16" />
            {{ project ? 'Modifier' : 'Créer' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { FolderPlus, Edit, X, Type, FileText, Palette, Check } from 'lucide-vue-next'

const props = defineProps({
  // Fixed: modelValue is the standard prop name for v-model in Vue 3
  modelValue: Boolean, 
  project: Object
})

// Fixed: update:modelValue allows the parent to automatically close the modal
const emit = defineEmits(['update:modelValue', 'submit'])

const formData = ref({
  name: '',
  description: '',
  color: '#6366f1'
})

// Sync data when editing an existing project
watch(() => props.project, (newProject) => {
  if (newProject) {
    formData.value = {
      name: newProject.name,
      description: newProject.description || '',
      color: newProject.color || '#6366f1'
    }
  } else {
    // Reset form for new project
    formData.value = {
      name: '',
      description: '',
      color: '#6366f1'
    }
  }
}, { immediate: true })

// Reset form when modal opens for a "New Project"
watch(() => props.modelValue, (isOpen) => {
  if (isOpen && !props.project) {
    formData.value = {
      name: '',
      description: '',
      color: '#6366f1'
    }
  }
})

const handleClose = () => {
  emit('update:modelValue', false)
}

const handleSubmit = () => {
  // Pass a copy of the data to avoid reference issues
  emit('submit', { ...formData.value })
}
</script>

<style scoped>

.modal-overlay {

  position: fixed;

  inset: 0;

  background: rgba(0, 0, 0, 0.5);

  display: flex;

  align-items: center;

  justify-content: center;

  z-index: 1000;

  backdrop-filter: blur(4px);

}



.modal-container {

  background: white;

  padding: 24px;

  border-radius: 16px;

  width: 90%;

  max-width: 500px;

  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);

}



.modal-header {

  display: flex;

  justify-content: space-between;

  align-items: center;

  margin-bottom: 20px;

}



.modal-header h2 {

  font-size: 20px;

  color: #333;

  display: flex;

  align-items: center;

  gap: 10px;

}



.btn-close {

  background: none;

  border: none;

  color: #888;

  cursor: pointer;

  padding: 4px;

  display: flex;

  align-items: center;

  transition: color 0.2s;

}



.btn-close:hover {

  color: #333;

}



.form-group {

  margin-bottom: 16px;

}



.form-group label {

  display: flex;

  align-items: center;

  gap: 6px;

  font-size: 14px;

  font-weight: 600;

  color: #374151;

  margin-bottom: 8px;

}



.form-group input,

.form-group textarea {

  width: 100%;

  padding: 10px 12px;

  border-radius: 8px;

  border: 1px solid #d1d5db;

  font-size: 14px;

  font-family: inherit;

  transition: border-color 0.2s, box-shadow 0.2s;

}



.form-group input:focus,

.form-group textarea:focus {

  outline: none;

  border-color: #7494ec;

  box-shadow: 0 0 0 3px rgba(116, 148, 236, 0.1);

}



.color-picker-wrapper {

  display: flex;

  align-items: center;

  gap: 12px;

}



.color-picker-wrapper input[type="color"] {

  width: 60px;

  height: 40px;

  cursor: pointer;

  border: 1px solid #d1d5db;

}



.color-value {

  font-size: 13px;

  color: #6b7280;

  font-family: monospace;

}



.modal-footer {

  display: flex;

  justify-content: flex-end;

  gap: 10px;

  margin-top: 20px;

}



.btn {

  display: flex;

  align-items: center;

  gap: 6px;

  padding: 10px 20px;

  border: none;

  border-radius: 8px;

  font-size: 14px;

  font-weight: 600;

  cursor: pointer;

  transition: all 0.2s;

}



.btn-primary {

  background: #7494ec;

  color: white;

}



.btn-primary:hover {

  background: #5a7de0;

}



.btn-secondary {

  background: #f3f4f6;

  color: #374151;

}



.btn-secondary:hover {

  background: #e5e7eb;

}

</style>