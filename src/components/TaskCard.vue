<template>
  <div 
    class="task-card"
    :class="`priority-${task.priority}`"
  >
    <div class="task-header">
      <span class="priority-badge" :class="`badge-${task.priority}`">
        <svg v-if="task.priority === 'high'" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"/>
          <line x1="12" y1="8" x2="12" y2="12"/>
          <line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
        <svg v-else-if="task.priority === 'medium'" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"/>
          <polyline points="12 6 12 12 16 14"/>
        </svg>
        <svg v-else width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"/>
        </svg>
        {{ priorityLabel }}
      </span>
      <button 
        class="task-delete" 
        @click.stop="$emit('delete', task)"
        title="Supprimer"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="3 6 5 6 21 6"/>
          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
        </svg>
      </button>
    </div>

    <h4 class="task-title">{{ task.title }}</h4>
    <p v-if="task.description" class="task-description">
      {{ task.description }}
    </p>

    <div class="task-footer">
      <span class="task-date">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
          <line x1="16" y1="2" x2="16" y2="6"/>
          <line x1="8" y1="2" x2="8" y2="6"/>
          <line x1="3" y1="10" x2="21" y2="10"/>
        </svg>
        {{ formattedDate }}
      </span>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  task: {
    type: Object,
    required: true
  }
})

defineEmits(['delete'])

const priorityLabel = computed(() => {
  const labels = { low: 'Basse', medium: 'Moyenne', high: 'Haute' }
  return labels[props.task.priority] || 'Moyenne'
})

const formattedDate = computed(() => {
  if (props.task.createdAt?.toDate) {
    return props.task.createdAt.toDate().toLocaleDateString('fr-FR')
  }
  if (props.task.createdAt instanceof Date) {
    return props.task.createdAt.toLocaleDateString('fr-FR')
  }
  return new Date().toLocaleDateString('fr-FR')
})
</script>

<style scoped>
.task-card {
  background: white;
  padding: 14px;
  border-radius: 10px;
  border-left: 3px solid #e5e7eb;
  cursor: pointer;
  transition: all 0.2s;
}

.task-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.task-card.priority-high {
  border-left-color: #ef4444;
}

.task-card.priority-medium {
  border-left-color: #f59e0b;
}

.task-card.priority-low {
  border-left-color: #10b981;
}

.task-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.priority-badge {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  padding: 4px 10px;
  border-radius: 12px;
  font-weight: 600;
}

.badge-high {
  background: #fee;
  color: #dc2626;
}

.badge-medium {
  background: #fef3c7;
  color: #d97706;
}

.badge-low {
  background: #d1fae5;
  color: #059669;
}

.task-delete {
  background: none;
  border: none;
  padding: 4px;
  cursor: pointer;
  color: #9ca3af;
  transition: color 0.2s;
  display: flex;
  align-items: center;
}

.task-delete:hover {
  color: #ef4444;
}

.task-title {
  font-size: 14px;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 6px;
  line-height: 1.4;
}

.task-description {
  font-size: 12px;
  color: #6b7280;
  margin: 0 0 10px;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.task-footer {
  display: flex;
  align-items: center;
  padding-top: 8px;
  border-top: 1px solid #f3f4f6;
}

.task-date {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  color: #9ca3af;
}
</style>