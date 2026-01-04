<template>
  <router-view v-if="!initializing" />
  <LoadingSpinner v-else fullscreen message="Chargement..." />
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useAuthStore } from "@/stores/index.js";
import LoadingSpinner from "@/components/LoadingSpinner.vue";

const authStore = useAuthStore();
const initializing = ref(true);

onMounted(() => {
  authStore.initAuthListener();
  
  setTimeout(() => {
    initializing.value = false;
  }, 500);
});
</script>

<style>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap');

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  background: linear-gradient(135deg, #f5f7fa, #e8ecf1);
  min-height: 100vh;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

#app {
  min-height: 100vh;
}
</style>