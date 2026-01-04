<template>
  <div class="home-wrapper">
    <AppNavBar />
    
    <div class="home-container">
      <div class="home-card">
        <div class="welcome-section">
          <div class="avatar">
            <img v-if="user?.photoURL" :src="user.photoURL" :alt="user.username" />
            <span v-else>{{ user?.username?.charAt(0).toUpperCase() }}</span>
          </div>
          <h1>
            Bonjour, {{ user?.username }}
            <svg class="wave-icon" width="32" height="32" viewBox="0 0 24 24" fill="none">
              <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
            </svg>
          </h1>
          <p class="subtitle">Bienvenue sur votre espace de gestion de projets</p>
        </div>

        <div class="actions-section">
          <router-link to="/dashboard" class="btn btn-primary">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="3" width="7" height="7"/>
              <rect x="14" y="3" width="7" height="7"/>
              <rect x="14" y="14" width="7" height="7"/>
              <rect x="3" y="14" width="7" height="7"/>
            </svg>
            Accéder au Dashboard
          </router-link>
        </div>

        <div class="info-card">
          <h3>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="20" x2="18" y2="10"/>
              <line x1="12" y1="20" x2="12" y2="4"/>
              <line x1="6" y1="20" x2="6" y2="14"/>
            </svg>
            Statistiques rapides
          </h3>
          <div class="stats">
            <div class="stat-item">
              <div class="stat-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
                </svg>
              </div>
              <div class="stat-content">
                <span class="stat-value">{{ projectCount }}</span>
                <span class="stat-label">Projets</span>
              </div>
            </div>
            <div class="stat-item">
              <div class="stat-icon email">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                  <polyline points="22,6 12,13 2,6"/>
                </svg>
              </div>
              <div class="stat-content">
                <span class="stat-value small">{{ user?.email }}</span>
                <span class="stat-label">Compte</span>
              </div>
            </div>
          </div>
        </div>

        <div class="features-grid">
          <div class="feature-item">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
            </svg>
            <span>Suivi en temps réel</span>
          </div>
          <div class="feature-item">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
              <circle cx="9" cy="7" r="4"/>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
            </svg>
            <span>Collaboration</span>
          </div>
          <div class="feature-item">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/>
              <polyline points="12 6 12 12 16 14"/>
            </svg>
            <span>Organisation efficace</span>
          </div>
          <div class="feature-item">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
              <polyline points="22 4 12 14.01 9 11.01"/>
            </svg>
            <span>Suivi des tâches</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted } from "vue";
import { useAuthStore, useProjectStore } from "@/stores";
import AppNavBar from "@/components/AppNavBar.vue";

const authStore = useAuthStore();
const projectStore = useProjectStore();

const user = computed(() => authStore.user);
const projectCount = computed(() => projectStore.projects.length);

onMounted(() => {
  projectStore.fetchProjects();
});
</script>

<style scoped>
.home-wrapper {
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa, #e8ecf1);
}

.home-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: calc(100vh - 4rem);
  padding: 2rem 1rem;
}

.home-card {
  background: white;
  border-radius: 1.5rem;
  padding: 3rem 2.5rem;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.1);
  max-width: 42rem;
  width: 100%;
}

.welcome-section {
  text-align: center;
  margin-bottom: 2rem;
}

.avatar {
  width: 5rem;
  height: 5rem;
  background: linear-gradient(135deg, #7494ec, #5a7de0);
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
  font-weight: 700;
  margin: 0 auto 1.25rem;
  overflow: hidden;
}

.avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

h1 {
  font-size: 2rem;
  color: #111827;
  margin-bottom: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.wave-icon {
  color: #f59e0b;
  animation: wave 1.5s ease-in-out infinite;
}

@keyframes wave {
  0%, 100% { transform: rotate(0deg); }
  25% { transform: rotate(20deg); }
  75% { transform: rotate(-10deg); }
}

.subtitle {
  color: #6b7280;
  font-size: 1rem;
}

.actions-section {
  margin-bottom: 2rem;
}

.btn {
  width: 100%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.625rem;
  padding: 1rem 1.5rem;
  border: none;
  border-radius: 0.75rem;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  text-decoration: none;
}

.btn-primary {
  background: #7494ec;
  color: white;
  box-shadow: 0 4px 15px rgba(116, 148, 236, 0.3);
}

.btn-primary:hover {
  background: #5a7de0;
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(116, 148, 236, 0.4);
}

.info-card {
  background: linear-gradient(135deg, #f0f9ff, #e0f2fe);
  padding: 1.75rem;
  border-radius: 1rem;
  margin-bottom: 1.5rem;
}

.info-card h3 {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #111827;
  margin-bottom: 1.5rem;
  font-size: 1.125rem;
}

.stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.25rem;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  background: white;
  border-radius: 0.75rem;
}

.stat-icon {
  width: 3rem;
  height: 3rem;
  background: linear-gradient(135deg, #eff6ff, #dbeafe);
  border-radius: 0.625rem;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #7494ec;
  flex-shrink: 0;
}

.stat-icon.email {
  background: linear-gradient(135deg, #fef3c7, #fde68a);
  color: #d97706;
}

.stat-content {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.stat-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: #7494ec;
  margin-bottom: 0.25rem;
}

.stat-value.small {
  font-size: 0.875rem;
  font-weight: 500;
  color: #374151;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.stat-label {
  font-size: 0.875rem;
  color: #6b7280;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem;
  background: #f9fafb;
  border-radius: 0.75rem;
  font-size: 0.875rem;
  color: #374151;
  font-weight: 500;
  transition: all 0.2s;
}

.feature-item:hover {
  background: #f3f4f6;
  transform: translateX(4px);
}

.feature-item svg {
  color: #7494ec;
  flex-shrink: 0;
}

@media (max-width: 640px) {
  .home-card {
    padding: 2rem 1.5rem;
  }
  
  h1 {
    font-size: 1.5rem;
  }
  
  .stats {
    grid-template-columns: 1fr;
  }
  
  .features-grid {
    grid-template-columns: 1fr;
  }
}
</style>