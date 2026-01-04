<template>
  <div class="auth-wrapper">
    <div class="container" :class="{ active: isRegister }">
      
      <div class="form-box login">
        <form @submit.prevent="handleLogin">
          <h1>Connexion</h1>
          
          <p v-if="authError && !isRegister" class="error-msg">{{ errorMessage }}</p>

          <div class="input-box">
            <input type="email" placeholder="Email" v-model="loginForm.email" required />
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
              <circle cx="12" cy="7" r="4"/>
            </svg>
          </div>

          <div class="input-box">
            <input type="password" placeholder="Mot de passe" v-model="loginForm.password" required />
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
            </svg>
          </div>
          
          <div class="forgot-link">
            <a href="#">Mot de passe oublié?</a>
          </div>

          <button class="btn" type="submit" :disabled="loading">
            <LoadingSpinner v-if="loading" size="1.25rem" />
            <span v-else>Se connecter</span>
          </button>
          
          <div class="divider">
            <span>ou</span>
          </div>
          
          <button type="button" class="google-signin" @click="handleGoogleLogin" :disabled="loading">
            <svg width="20" height="20" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            <span>Continuer avec Google</span>
          </button>
        </form>
      </div>

      <div class="form-box register">
        <form @submit.prevent="handleRegister">
          <h1>Inscription</h1>

          <p v-if="authError && isRegister" class="error-msg">{{ errorMessage }}</p>

          <div class="input-box">
            <input type="text" placeholder="Nom d'utilisateur" v-model="registerForm.username" required />
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
              <circle cx="12" cy="7" r="4"/>
            </svg>
          </div>

          <div class="input-box">
            <input type="email" placeholder="Email" v-model="registerForm.email" required />
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
              <polyline points="22,6 12,13 2,6"/>
            </svg>
          </div>

          <div class="input-box">
            <input type="password" placeholder="Mot de passe" v-model="registerForm.password" required />
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
            </svg>
          </div>

          <button class="btn" type="submit" :disabled="loading">
            <LoadingSpinner v-if="loading" size="1.25rem" />
            <span v-else>S'inscrire</span>
          </button>
          
          <div class="divider">
            <span>ou</span>
          </div>
          
          <button type="button" class="google-signin" @click="handleGoogleLogin" :disabled="loading">
            <svg width="20" height="20" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            <span>Continuer avec Google</span>
          </button>
        </form>
      </div>

      <div class="toggle-box">
        <div class="toggle-panel toggle-left">
          <h1>Bienvenue!</h1>
          <p>Vous n'avez pas de compte?</p>
          <button class="btn" @click="isRegister = true" type="button">S'inscrire</button>
        </div>

        <div class="toggle-panel toggle-right">
          <h1>Bon retour!</h1>
          <p>Vous avez déjà un compte?</p>
          <button class="btn" @click="isRegister = false" type="button">Se connecter</button>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "@/stores";
import LoadingSpinner from "@/components/LoadingSpinner.vue";

const router = useRouter();
const authStore = useAuthStore();

const isRegister = ref(false);
const loading = ref(false);

const loginForm = ref({ email: "", password: "" });
const registerForm = ref({ username: "", email: "", password: "" });

const authError = computed(() => authStore.authError);
const errorMessage = computed(() => {
  if (!authError.value) return "";
  const errorMap = {
    "auth/user-not-found": "Utilisateur non trouvé",
    "auth/wrong-password": "Mot de passe incorrect",
    "auth/email-already-in-use": "Email déjà utilisé",
    "auth/weak-password": "Mot de passe trop faible",
    "auth/invalid-email": "Email invalide",
    "auth/invalid-credential": "Email ou mot de passe incorrect",
  };
  return errorMap[authError.value] || "Erreur d'authentification";
});

const handleLogin = async () => {
  loading.value = true;
  try {
    await authStore.login(loginForm.value);
    if (authStore.isAuthenticated) router.push("/");
  } catch (error) {
    console.error('Login error:', error);
  } finally {
    loading.value = false;
  }
};

const handleRegister = async () => {
  loading.value = true;
  try {
    await authStore.register(registerForm.value);
    if (authStore.isAuthenticated) router.push("/");
  } catch (error) {
    console.error('Register error:', error);
  } finally {
    loading.value = false;
  }
};

const handleGoogleLogin = async () => {
  loading.value = true;
  try {
    await authStore.loginWithGoogle();
    if (authStore.isAuthenticated) router.push("/");
  } catch (error) {
    console.error("Google login error:", error);
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');

.auth-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  width: 100%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 1rem;
}

.container {
  position: relative;
  width: 100%;
  max-width: 850px;
  height: 550px;
  background-color: #ffffff;
  border-radius: 1.5rem;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  overflow: hidden;
}

.form-box {
  position: absolute;
  right: 0;
  width: 50%;
  height: 100%;
  background-color: #ffff;
  display: flex;
  align-items: center;
  color: #333;
  padding: 2.5rem;
  z-index: 1;
  transition: right 0.6s ease-in-out 1.2s, visibility 0s 1s;
}

.container.active .form-box {
  right: 50%;
}

.form-box.register {
  visibility: hidden;
}

.container.active .form-box.register {
  visibility: visible;
}

form {
  width: 100%;
  text-align: center;
}

.container h1 {
  font-size: 1.75rem;
  margin-bottom: 1.5rem;
  color: #111827;
}

.input-box {
  position: relative;
  margin: 1.25rem 0;
}

.input-box input {
  width: 100%;
  padding: 0.875rem 3rem 0.875rem 1rem;
  background: #f3f4f6;
  border-radius: 0.625rem;
  border: 1px solid transparent;
  outline: none;
  font-size: 0.9375rem;
  color: #111827;
  font-weight: 500;
  transition: all 0.3s;
}

.input-box input:focus {
  background: white;
  border-color: #7494ec;
  box-shadow: 0 0 0 3px rgba(116, 148, 236, 0.1);
}

.input-box svg {
  position: absolute;
  right: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: #9ca3af;
}

.forgot-link {
  margin: -0.5rem 0 1rem;
  text-align: right;
}

.forgot-link a {
  font-size: 0.875rem;
  color: #7494ec;
  text-decoration: none;
  font-weight: 500;
}

.forgot-link a:hover {
  text-decoration: underline;
}

.btn {
  width: 100%;
  height: 3rem;
  background: #7494ec;
  color: #ffff;
  font-size: 0.9375rem;
  font-weight: 600;
  cursor: pointer;
  border: none;
  border-radius: 0.625rem;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.btn:hover:not(:disabled) {
  background: #5a7de0;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(116, 148, 236, 0.4);
}

.btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.divider {
  margin: 1.25rem 0;
  position: relative;
  text-align: center;
}

.divider::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  width: 100%;
  height: 1px;
  background: #e5e7eb;
}

.divider span {
  position: relative;
  background: white;
  padding: 0 0.75rem;
  color: #9ca3af;
  font-size: 0.875rem;
}

.google-signin {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  cursor: pointer;
  padding: 0.875rem;
  border: 1px solid #e5e7eb;
  border-radius: 0.625rem;
  background: white;
  transition: all 0.3s;
  font-size: 0.9375rem;
  font-weight: 500;
  color: #374151;
}

.google-signin:hover:not(:disabled) {
  background-color: #f9fafb;
  border-color: #d1d5db;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.google-signin:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.toggle-box {
  width: 100%;
  height: 100%;
  position: absolute;
}

.toggle-box::before {
  content: '';
  position: absolute;
  left: -250%;
  width: 300%;
  height: 100%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  z-index: 2;
  border-radius: 150px;
  transition: 1.8s ease-in-out;
}

.container.active .toggle-box::before {
  left: 50%;
}

.toggle-panel {
  position: absolute;
  width: 50%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  color: #fff;
  z-index: 2;
  padding: 2rem;
  transition: 0.6s ease-in-out;
}

.toggle-panel h1 {
  color: white;
  font-size: 2rem;
  margin-bottom: 1rem;
}

.toggle-panel p {
  margin-bottom: 1.5rem;
  font-size: 1rem;
}

.toggle-panel.toggle-left {
  left: 0;
  transition-delay: 1.2s;
}

.container.active .toggle-panel.toggle-left {
  left: -50%;
  transition-delay: 0.6s;
}

.toggle-panel.toggle-right {
  right: -50%;
  transition-delay: 0.6s;
}

.container.active .toggle-panel.toggle-right {
  right: 0;
  transition-delay: 1.2s;
}

.toggle-panel .btn {
  width: 10rem;
  height: 3rem;
  background-color: transparent;
  border: 2px solid #fff;
  box-shadow: none;
}

.toggle-panel .btn:hover {
  background: rgba(255, 255, 255, 0.1);
}

.error-msg {
  color: #dc2626;
  background: #fee2e2;
  padding: 0.625rem;
  font-size: 0.8125rem;
  border-radius: 0.5rem;
  margin-bottom: 1rem;
  font-weight: 500;
}

@media (max-width: 768px) {
  .container {
    height: auto;
    min-height: 550px;
  }
  
  .form-box {
    width: 100%;
    position: static;
    padding: 2rem;
  }
  
  .toggle-box {
    display: none;
  }
}
</style>