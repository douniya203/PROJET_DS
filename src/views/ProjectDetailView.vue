<template>
  <div class="kanban-wrapper">
    <AppNavBar />
    
    <div class="kanban-container">
      <div class="kanban-header">
        <div class="header-left">
          <router-link to="/dashboard" class="back-btn">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="19" y1="12" x2="5" y2="12"/>
              <polyline points="12 19 5 12 12 5"/>
            </svg>
            Dashboard
          </router-link>
          <div class="project-info">
            <h1>{{ currentProject?.name || 'Projet' }}</h1>
            <p class="project-desc">{{ currentProject?.description || 'Gérez vos tâches' }}</p>
          </div>
        </div>
        <button class="btn-add-task" @click="openTaskModal()">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="12" y1="5" x2="12" y2="19"/>
            <line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Nouvelle tâche
        </button>
      </div>

      <LoadingSpinner v-if="loadingTasks" message="Chargement des tâches..." />

      <div v-else class="kanban-board">
        <div class="kanban-column">
          <div class="column-header todo-header">
            <svg class="column-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
            </svg>
            <h3>À faire</h3>
            <span class="task-count">{{ todoTasks.length }}</span>
          </div>
          <div class="tasks-container">
            <TaskCard
              v-for="task in todoTasks"
              :key="task.id"
              :task="task"
              @click="openTaskModal(task)"
              @delete="confirmDeleteTask(task)"
            />
            <div v-if="todoTasks.length === 0" class="empty-column">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <circle cx="12" cy="12" r="10"/>
              </svg>
              <p>Aucune tâche à faire</p>
            </div>
          </div>
        </div>

        <div class="kanban-column">
          <div class="column-header progress-header">
            <svg class="column-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/>
              <polyline points="12 6 12 12 16 14"/>
            </svg>
            <h3>En cours</h3>
            <span class="task-count">{{ inProgressTasks.length }}</span>
          </div>
          <div class="tasks-container">
            <TaskCard
              v-for="task in inProgressTasks"
              :key="task.id"
              :task="task"
              @click="openTaskModal(task)"
              @delete="confirmDeleteTask(task)"
            />
            <div v-if="inProgressTasks.length === 0" class="empty-column">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <circle cx="12" cy="12" r="10"/>
              </svg>
              <p>Aucune tâche en cours</p>
            </div>
          </div>
        </div>

        <div class="kanban-column">
          <div class="column-header done-header">
            <svg class="column-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
              <polyline points="22 4 12 14.01 9 11.01"/>
            </svg>
            <h3>Terminé</h3>
            <span class="task-count">{{ doneTasks.length }}</span>
          </div>
          <div class="tasks-container">
            <TaskCard
              v-for="task in doneTasks"
              :key="task.id"
              :task="task"
              @click="openTaskModal(task)"
              @delete="confirmDeleteTask(task)"
            />
            <div v-if="doneTasks.length === 0" class="empty-column">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <circle cx="12" cy="12" r="10"/>
              </svg>
              <p>Aucune tâche terminée</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <Teleport to="body">
      <Transition name="modal">
        <div v-if="isTaskModalOpen" class="modal-overlay" @click="closeTaskModal">
          <div class="modal-container" @click.stop>
            <div class="modal-header">
              <h2>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                  <polyline points="14 2 14 8 20 8"/>
                </svg>
                {{ isEditingTask ? 'Modifier la tâche' : 'Nouvelle tâche' }}
              </h2>
              <button class="btn-close" @click="closeTaskModal" type="button">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <line x1="18" y1="6" x2="6" y2="18"/>
                  <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>

            <form class="modal-body" @submit.prevent="handleTaskSubmit">
              <div class="form-group">
                <label for="task-title">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="8" y1="6" x2="21" y2="6"/>
                    <line x1="8" y1="12" x2="21" y2="12"/>
                    <line x1="8" y1="18" x2="21" y2="18"/>
                  </svg>
                  Titre *
                </label>
                <input 
                  id="task-title"
                  v-model="taskForm.title" 
                  required 
                  placeholder="Ex: Terminer le rapport" 
                />
              </div>

              <div class="form-group">
                <label for="task-desc">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                  </svg>
                  Description
                </label>
                <textarea 
                  id="task-desc"
                  v-model="taskForm.description" 
                  placeholder="Détails de la tâche..." 
                  rows="4"
                />
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label for="task-status">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
                    </svg>
                    Statut *
                  </label>
                  <select id="task-status" v-model="taskForm.status" required>
                    <option value="todo">À faire</option>
                    <option value="inprogress">En cours</option>
                    <option value="done">Terminé</option>
                  </select>
                </div>

                <div class="form-group">
                  <label for="task-priority">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
                    </svg>
                    Priorité *
                  </label>
                  <select id="task-priority" v-model="taskForm.priority" required>
                    <option value="low">Basse</option>
                    <option value="medium">Moyenne</option>
                    <option value="high">Haute</option>
                  </select>
                </div>
              </div>

              <div class="modal-footer">
                <button type="button" class="btn btn-secondary" @click="closeTaskModal">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="18" y1="6" x2="6" y2="18"/>
                    <line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                  Annuler
                </button>
                <button type="submit" class="btn btn-primary">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                  {{ isEditingTask ? 'Modifier' : 'Créer' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </Transition>

      <Transition name="modal">
        <div v-if="isDeleteTaskModalOpen" class="modal-overlay" @click="closeDeleteTaskModal">
          <div class="delete-modal" @click.stop>
            <div class="delete-icon">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/>
                <line x1="15" y1="9" x2="9" y2="15"/>
                <line x1="9" y1="9" x2="15" y2="15"/>
              </svg>
            </div>
            <h3>Supprimer la tâche</h3>
            <p>
              Êtes-vous sûr de vouloir supprimer
              <strong>{{ taskToDelete?.title }}</strong> ?
            </p>
            <div class="delete-actions">
              <button class="btn btn-secondary" @click="closeDeleteTaskModal">
                Annuler
              </button>
              <button class="btn btn-danger" @click="handleDeleteTask">
                Supprimer
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { useProjectStore } from '@/stores/index.js';
import AppNavBar from '@/components/AppNavBar.vue';
import TaskCard from '@/components/TaskCard.vue';
import LoadingSpinner from '@/components/LoadingSpinner.vue';

const route = useRoute();
const projectStore = useProjectStore();

const projectId = ref(route.params.id);
const isTaskModalOpen = ref(false);
const isDeleteTaskModalOpen = ref(false);
const isEditingTask = ref(false);
const taskToDelete = ref(null);

const taskForm = ref({
  title: '',
  description: '',
  status: 'todo',
  priority: 'medium'
});

const currentProject = computed(() => projectStore.getProjectById(projectId.value));
const loadingTasks = computed(() => projectStore.loadingTasks);
const todoTasks = computed(() => projectStore.tasksByStatus('todo'));
const inProgressTasks = computed(() => projectStore.tasksByStatus('inprogress'));
const doneTasks = computed(() => projectStore.tasksByStatus('done'));

onMounted(async () => {
  if (!currentProject.value) {
    await projectStore.fetchProjects();
  }
  await projectStore.fetchTasks(projectId.value);
});

const openTaskModal = (task = null) => {
  if (task) {
    isEditingTask.value = true;
    taskForm.value = { ...task };
  } else {
    isEditingTask.value = false;
    taskForm.value = {
      title: '',
      description: '',
      status: 'todo',
      priority: 'medium'
    };
  }
  isTaskModalOpen.value = true;
};

const closeTaskModal = () => {
  isTaskModalOpen.value = false;
  isEditingTask.value = false;
};

const handleTaskSubmit = async () => {
  try {
    if (isEditingTask.value) {
      await projectStore.updateTask({
        taskId: taskForm.value.id,
        data: {
          title: taskForm.value.title,
          description: taskForm.value.description,
          status: taskForm.value.status,
          priority: taskForm.value.priority
        }
      });
    } else {
      await projectStore.addTask({
        projectId: projectId.value,
        taskData: taskForm.value
      });
    }
    closeTaskModal();
  } catch (error) {
    console.error('Error submitting task:', error);
  }
};

const confirmDeleteTask = (task) => {
  taskToDelete.value = task;
  isDeleteTaskModalOpen.value = true;
};

const closeDeleteTaskModal = () => {
  isDeleteTaskModalOpen.value = false;
  taskToDelete.value = null;
};

const handleDeleteTask = async () => {
  try {
    await projectStore.deleteTask({
      taskId: taskToDelete.value.id
    });
    closeDeleteTaskModal();
  } catch (error) {
    console.error('Error deleting task:', error);
  }
};
</script>

<style scoped>
.kanban-wrapper {
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa, #e8ecf1);
}

.kanban-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 2rem 1.5rem;
}

.kanban-header {
  background: white;
  padding: 1.75rem 2rem;
  border-radius: 1rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  flex-wrap: wrap;
  gap: 1.5rem;
}

.header-left {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.back-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  color: #7494ec;
  text-decoration: none;
  font-weight: 600;
  font-size: 0.875rem;
  transition: color 0.2s;
  width: fit-content;
}

.back-btn:hover {
  color: #5a7de0;
}

.project-info h1 {
  font-size: 1.75rem;
  color: #111827;
  margin: 0;
}

.project-desc {
  color: #6b7280;
  font-size: 0.875rem;
  margin: 0.25rem 0 0;
}

.btn-add-task {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  background: #7494ec;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 0.625rem;
  font-size: 0.9375rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 4px 15px rgba(116, 148, 236, 0.3);
}

.btn-add-task:hover {
  background: #5a7de0;
  transform: translateY(-1px);
  box-shadow: 0 6px 20px rgba(116, 148, 236, 0.4);
}

.kanban-board {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 1.5rem;
}

.kanban-column {
  background: white;
  border-radius: 1rem;
  padding: 1.25rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  min-height: 500px;
}

.column-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem;
  border-radius: 0.75rem;
  margin-bottom: 1.25rem;
}

.column-icon {
  flex-shrink: 0;
}

.column-header h3 {
  flex: 1;
  font-size: 1.0625rem;
  margin: 0;
}

.task-count {
  background: rgba(255, 255, 255, 0.3);
  padding: 0.25rem 0.75rem;
  border-radius: 1rem;
  font-size: 0.875rem;
  font-weight: 600;
}

.todo-header {
  background: linear-gradient(135deg, #fbbf24, #f59e0b);
  color: white;
}

.progress-header {
  background: linear-gradient(135deg, #60a5fa, #3b82f6);
  color: white;
}

.done-header {
  background: linear-gradient(135deg, #34d399, #10b981);
  color: white;
}

.tasks-container {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.empty-column {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem 1.5rem;
  color: #9ca3af;
  text-align: center;
}

.empty-column svg {
  margin-bottom: 0.75rem;
  opacity: 0.5;
}

.empty-column p {
  font-size: 0.875rem;
  font-style: italic;
  margin: 0;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(4px);
  padding: 1rem;
}

.modal-container,
.delete-modal {
  background: white;
  border-radius: 1rem;
  width: 100%;
  max-width: 32rem;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  max-height: 90vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
}

.modal-header h2 {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1.25rem;
  color: #111827;
  margin: 0;
}

.btn-close {
  background: none;
  border: none;
  color: #6b7280;
  cursor: pointer;
  padding: 0.25rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 0.375rem;
  transition: all 0.2s;
}

.btn-close:hover {
  background: #f3f4f6;
  color: #111827;
}

.modal-body {
  padding: 1.5rem;
}

.form-group {
  margin-bottom: 1.25rem;
}

.form-group label {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  font-size: 0.875rem;
  font-weight: 600;
  color: #374151;
  margin-bottom: 0.5rem;
}

.form-group input,
.form-group textarea,
.form-group select {
  width: 100%;
  padding: 0.625rem 0.75rem;
  border-radius: 0.5rem;
  border: 1px solid #d1d5db;
  font-size: 0.875rem;
  font-family: inherit;
  transition: all 0.2s;
}

.form-group input:focus,
.form-group textarea:focus,
.form-group select:focus {
  outline: none;
  border-color: #7494ec;
  box-shadow: 0 0 0 3px rgba(116, 148, 236, 0.1);
}

.form-group textarea {
  resize: vertical;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.modal-footer,
.delete-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  padding-top: 1rem;
  border-top: 1px solid #e5e7eb;
}

.btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.625rem 1rem;
  border: none;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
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

.btn-danger {
  background: #ef4444;
  color: white;
}

.btn-danger:hover {
  background: #dc2626;
}

.delete-modal {
  padding: 2rem;
  max-width: 26rem;
  text-align: center;
}

.delete-icon {
  width: 4rem;
  height: 4rem;
  background: #fee;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1rem;
  color: #dc2626;
}

.delete-modal h3 {
  color: #111827;
  font-size: 1.25rem;
  margin-bottom: 0.75rem;
}

.delete-modal p {
  color: #6b7280;
  margin-bottom: 1.5rem;
  line-height: 1.6;
}

.delete-modal strong {
  color: #dc2626;
}

.delete-actions {
  border-top: none;
  padding-top: 0;
  justify-content: center;
}

.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s ease;
}

.modal-enter-active .modal-container,
.modal-enter-active .delete-modal,
.modal-leave-active .modal-container,
.modal-leave-active .delete-modal {
  transition: transform 0.2s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .modal-container,
.modal-enter-from .delete-modal,
.modal-leave-to .modal-container,
.modal-leave-to .delete-modal {
  transform: scale(0.95);
}

@media (max-width: 768px) {
  .kanban-container {
    padding: 1.5rem 1rem;
  }
  
  .kanban-header {
    padding: 1.5rem;
  }
  
  .project-info h1 {
    font-size: 1.5rem;
  }
  
  .kanban-board {
    grid-template-columns: 1fr;
  }
  
  .form-row {
    grid-template-columns: 1fr;
  }
}
</style>