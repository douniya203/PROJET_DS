<template>
  <div class="dashboard-wrapper">
    <AppNavBar />
    
    <div class="dashboard-container">
      <div class="dashboard-header">
        <div>
          <h1>Mes Projets</h1>
          <p class="subtitle">Gérez et organisez tous vos projets</p>
        </div>
        <button class="btn-create" @click="openProjectModal()">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="12" y1="5" x2="12" y2="19"/>
            <line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Nouveau Projet
        </button>
      </div>

      <LoadingSpinner v-if="loadingProjects || authStore.initializing" message="Chargement des projets..." />

      <div v-else-if="projects.length === 0" class="empty-state">
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
        </svg>
        <h3>Aucun projet</h3>
        <p>Commencez par créer votre premier projet</p>
        <button class="btn-primary" @click="openProjectModal()">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="12" y1="5" x2="12" y2="19"/>
            <line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Créer un projet
        </button>
      </div>

      <div v-else class="projects-grid">
        <div
          v-for="project in projects"
          :key="project.id"
          class="project-card"
          @click="goToProject(project.id)"
        >
          <div class="project-header">
            <div class="project-icon" :style="{ background: project.color || '#7494ec' }">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
                <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
              </svg>
            </div>
            <div class="project-actions">
              <button @click.stop="openProjectModal(project)" class="action-btn">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                </svg>
              </button>
              <button @click.stop="confirmDeleteProject(project)" class="action-btn delete">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="3 6 5 6 21 6"/>
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                </svg>
              </button>
            </div>
          </div>
          <h3 class="project-name">{{ project.name }}</h3>
          <p class="project-description">{{ project.description || 'Pas de description' }}</p>
          <div class="project-footer">
            <span class="project-date">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                <line x1="16" y1="2" x2="16" y2="6"/>
                <line x1="8" y1="2" x2="8" y2="6"/>
                <line x1="3" y1="10" x2="21" y2="10"/>
              </svg>
              {{ formatDate(project.createdAt) }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <ProjectModal
      v-model="isProjectModalOpen"
      :project="selectedProject"
      @submit="handleProjectSubmit"
    />

    <Teleport to="body">
      <Transition name="modal">
        <div v-if="isDeleteModalOpen" class="modal-overlay" @click="closeDeleteModal">
          <div class="delete-modal" @click.stop>
            <div class="delete-icon">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/>
                <line x1="12" y1="8" x2="12" y2="12"/>
                <line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
            </div>
            <h3>Supprimer le projet</h3>
            <p>
              Êtes-vous sûr de vouloir supprimer
              <strong>{{ projectToDelete?.name }}</strong> ?
              Cette action est irréversible.
            </p>
            <div class="delete-actions">
              <button class="btn btn-secondary" @click="closeDeleteModal">
                Annuler
              </button>
              <button class="btn btn-danger" @click="handleDeleteProject">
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
import { ref, computed, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useProjectStore, useAuthStore } from '@/stores/index.js';
import AppNavBar from '@/components/AppNavBar.vue';
import ProjectModal from '@/components/ProjectModal.vue';
import LoadingSpinner from '@/components/LoadingSpinner.vue';

const router = useRouter();
const projectStore = useProjectStore();
const authStore = useAuthStore();

const isProjectModalOpen = ref(false);
const isDeleteModalOpen = ref(false);
const selectedProject = ref(null);
const projectToDelete = ref(null);

const projects = computed(() => projectStore.projects);
const loadingProjects = computed(() => projectStore.loadingProjects);

// SOLUTION: This watch ensures that even after a refresh, 
// as soon as the user is authenticated, we fetch their projects.
watch(() => authStore.user, async (newUser) => {
  if (newUser && newUser.uid) {
    console.log('User recognized:', newUser.uid);
    await projectStore.fetchProjects();
  }
}, { immediate: true });

const openProjectModal = (project = null) => {
  selectedProject.value = project;
  isProjectModalOpen.value = true;
};

const handleProjectSubmit = async (projectData) => {
  try {
    if (selectedProject.value) {
      await projectStore.updateProject({
        projectId: selectedProject.value.id,
        data: projectData
      });
    } else {
      await projectStore.addProject(projectData);
    }
    isProjectModalOpen.value = false;
    selectedProject.value = null;
  } catch (error) {
    console.error('Project submission error:', error);
    alert('Erreur: ' + error.message);
  }
};

const confirmDeleteProject = (project) => {
  projectToDelete.value = project;
  isDeleteModalOpen.value = true;
};

const closeDeleteModal = () => {
  isDeleteModalOpen.value = false;
  projectToDelete.value = null;
};

const handleDeleteProject = async () => {
  try {
    await projectStore.deleteProject(projectToDelete.value.id);
    closeDeleteModal();
  } catch (error) {
    alert('Erreur lors de la suppression');
  }
};

const goToProject = (id) => {
  router.push(`/project/${id}`);
};

// SOLUTION: Firestore Timestamps need special conversion to Date
const formatDate = (dateValue) => {
  if (!dateValue) return 'Récemment';
  
  let date;
  if (dateValue.seconds) {
    date = new Date(dateValue.seconds * 1000);
  } else {
    date = new Date(dateValue);
  }

  return date.toLocaleDateString('fr-FR', { 
    day: 'numeric', 
    month: 'long', 
    year: 'numeric' 
  });
};
</script>

<style scoped>

.dashboard-wrapper {

  min-height: 100vh;

  background: linear-gradient(135deg, #f5f7fa, #e8ecf1);

}



.dashboard-container {

  max-width: 1200px;

  margin: 0 auto;

  padding: 2rem 1.5rem;

}



.dashboard-header {

  display: flex;

  justify-content: space-between;

  align-items: center;

  margin-bottom: 2rem;

  flex-wrap: wrap;

  gap: 1rem;

}



.dashboard-header h1 {

  font-size: 2rem;

  color: #111827;

  margin: 0;

}



.subtitle {

  color: #6b7280;

  font-size: 0.875rem;

  margin: 0.25rem 0 0;

}



.btn-create {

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



.btn-create:hover {

  background: #5a7de0;

  transform: translateY(-1px);

  box-shadow: 0 6px 20px rgba(116, 148, 236, 0.4);

}



.empty-state {

  text-align: center;

  padding: 4rem 2rem;

  background: white;

  border-radius: 1rem;

  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);

}



.empty-state svg {

  color: #d1d5db;

  margin-bottom: 1rem;

}



.empty-state h3 {

  color: #111827;

  font-size: 1.25rem;

  margin-bottom: 0.5rem;

}



.empty-state p {

  color: #6b7280;

  margin-bottom: 1.5rem;

}



.btn-primary {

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

}



.btn-primary:hover {

  background: #5a7de0;

}



.projects-grid {

  display: grid;

  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));

  gap: 1.5rem;

}



.project-card {

  background: white;

  padding: 1.5rem;

  border-radius: 1rem;

  cursor: pointer;

  transition: all 0.2s ease;

  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);

}



.project-card:hover {

  transform: translateY(-4px);

  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.15);

}



.project-header {

  display: flex;

  justify-content: space-between;

  align-items: flex-start;

  margin-bottom: 1rem;

}



.project-icon {

  width: 3rem;

  height: 3rem;

  border-radius: 0.75rem;

  display: flex;

  align-items: center;

  justify-content: center;

}



.project-actions {

  display: flex;

  gap: 0.5rem;

}



.action-btn {

  background: #f3f4f6;

  border: none;

  padding: 0.5rem;

  border-radius: 0.5rem;

  color: #6b7280;

  cursor: pointer;

  display: flex;

  align-items: center;

  justify-content: center;

  transition: all 0.2s;

}



.action-btn:hover {

  background: #e5e7eb;

  color: #111827;

}



.action-btn.delete:hover {

  background: #fee;

  color: #dc2626;

}



.project-name {

  font-size: 1.125rem;

  font-weight: 600;

  color: #111827;

  margin: 0 0 0.5rem;

}



.project-description {

  font-size: 0.875rem;

  color: #6b7280;

  margin: 0 0 1rem;

  line-height: 1.5;

  display: -webkit-box;

  -webkit-line-clamp: 2;

  -webkit-box-orient: vertical;

  overflow: hidden;

}



.project-footer {

  display: flex;

  align-items: center;

  padding-top: 1rem;

  border-top: 1px solid #f3f4f6;

}



.project-date {

  display: flex;

  align-items: center;

  gap: 0.375rem;

  color: #9ca3af;

  font-size: 0.75rem;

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



.delete-modal {

  background: white;

  padding: 2rem;

  border-radius: 1rem;

  width: 100%;

  max-width: 26rem;

  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);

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

  display: flex;

  gap: 0.75rem;

  justify-content: center;

}



.btn {

  padding: 0.625rem 1.25rem;

  border: none;

  border-radius: 0.5rem;

  font-size: 0.875rem;

  font-weight: 600;

  cursor: pointer;

  transition: all 0.2s ease;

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



.modal-enter-active,

.modal-leave-active {

  transition: opacity 0.2s ease;

}



.modal-enter-from,

.modal-leave-to {

  opacity: 0;

}



@media (max-width: 640px) {

  .dashboard-container {

    padding: 1.5rem 1rem;

  }

 

  .dashboard-header h1 {

    font-size: 1.5rem;

  }

 

  .projects-grid {

    grid-template-columns: 1fr;

  }

}

</style>