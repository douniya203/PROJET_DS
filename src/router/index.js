import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "@/stores/index.js";

const routes = [
  { 
    path: "/", 
    name: "Home", 
    component: () => import("@/views/HomeView.vue"), 
    meta: { requiresAuth: true } 
  },
  { 
    path: "/login", 
    name: "Login", 
    component: () => import("@/views/LoginView.vue"),
    meta: { requiresGuest: true }
  },
  { 
    path: "/dashboard", 
    name: "Dashboard", 
    component: () => import("@/views/DashboardView.vue"), 
    meta: { requiresAuth: true } 
  },
  { 
    path: "/project/:id", 
    name: "ProjectDetail", 
    component: () => import("@/views/ProjectDetailView.vue"), 
    meta: { requiresAuth: true } 
  },
  {
    path: "/:pathMatch(.*)*",
    redirect: "/"
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

router.beforeEach((to, from, next) => {
  const authStore = useAuthStore();
  
  // Wait for auth initialization
  if (authStore.initializing) {
    // Watch for initialization to complete
    const unwatch = authStore.$subscribe((mutation, state) => {
      if (!state.initializing) {
        unwatch();
        checkNavigation();
      }
    });
  } else {
    checkNavigation();
  }
  
  function checkNavigation() {
    const isAuthenticated = authStore.isAuthenticated;
    
    if (to.meta.requiresAuth && !isAuthenticated) {
      next("/login");
    } else if (to.meta.requiresGuest && isAuthenticated) {
      next("/");
    } else {
      next();
    }
  }
});

export default router;