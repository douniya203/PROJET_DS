import { defineStore } from 'pinia';
import { 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup
} from 'firebase/auth';
import { 
  collection, 
  addDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  doc,
  query,
  where,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import { auth, db } from '@/firebase/index.js';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    authError: null,
    initializing: true
  }),

  getters: {
    isAuthenticated: (state) => !!state.user,
    currentUser: (state) => state.user
  },

  actions: {
    async register({ username, email, password }) {
      try {
        this.authError = null;
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        await addDoc(collection(db, 'users'), {
          uid: user.uid,
          email: user.email,
          username: username,
          createdAt: serverTimestamp()
        });

        this.user = {
          uid: user.uid,
          email: user.email,
          username: username
        };
      } catch (error) {
        this.authError = error.code;
        throw error;
      }
    },

    async login({ email, password }) {
      try {
        this.authError = null;
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        const q = query(collection(db, 'users'), where('uid', '==', user.uid));
        const querySnapshot = await getDocs(q);
        
        let username = 'User';
        querySnapshot.forEach((doc) => {
          username = doc.data().username;
        });
        
        this.user = {
          uid: user.uid,
          email: user.email,
          username: username
        };
      } catch (error) {
        this.authError = error.code;
        throw error;
      }
    },

    async loginWithGoogle() {
      try {
        this.authError = null;
        const provider = new GoogleAuthProvider();
        const userCredential = await signInWithPopup(auth, provider);
        const user = userCredential.user;
        
        // CHECK: Verify if user exists in our Firestore database
        const q = query(collection(db, 'users'), where('uid', '==', user.uid));
        const querySnapshot = await getDocs(q);
        
        if (querySnapshot.empty) {
          // USER DOES NOT EXIST: Log them out immediately
          await signOut(auth);
          this.user = null;
          throw new Error("Accès refusé : Ce compte Google n'est pas autorisé.");
        }
        
        let userData = {};
        querySnapshot.forEach((doc) => {
          userData = doc.data();
        });

        this.user = {
          uid: user.uid,
          email: user.email,
          username: userData.username || user.displayName,
          photoURL: user.photoURL
        };
      } catch (error) {
        this.authError = error.message;
        throw error;
      }
    },

    async logout() {
      try {
        await signOut(auth);
        this.user = null;
      } catch (error) {
        this.authError = error.code;
      }
    },

    initAuthListener() {
      onAuthStateChanged(auth, async (user) => {
        if (user) {
          const q = query(collection(db, 'users'), where('uid', '==', user.uid));
          const querySnapshot = await getDocs(q);
          
          let username = 'User';
          let photoURL = null;
          querySnapshot.forEach((doc) => {
            const data = doc.data();
            username = data.username;
            photoURL = data.photoURL;
          });
          
          this.user = {
            uid: user.uid,
            email: user.email,
            username: username,
            photoURL: photoURL
          };
        } else {
          this.user = null;
        }
        this.initializing = false;
      });
    }
  }
});

export const useProjectStore = defineStore('project', {
  state: () => ({
    projects: [],
    tasks: [],
    loadingProjects: false,
    loadingTasks: false
  }),

  getters: {
    getProjectById: (state) => (id) => state.projects.find(p => p.id === id),
    tasksByStatus: (state) => (status) => state.tasks.filter(t => t.status === status)
  },

  actions: {
    async fetchProjects() {
      const authStore = useAuthStore();
      if (!authStore.user) return;

      try {
        this.loadingProjects = true;
        const q = query(collection(db, 'projects'), where('creatorId', '==', authStore.user.uid));
        const querySnapshot = await getDocs(q);
        
        this.projects = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
      } catch (error) {
        throw error;
      } finally {
        this.loadingProjects = false;
      }
    },

    async addProject(projectData) {
      const authStore = useAuthStore();
      if (!authStore.user) throw new Error('Non authentifié');

      try {
        const projectToAdd = {
          name: projectData.name,
          description: projectData.description || '',
          color: projectData.color || '#6366f1',
          creatorId: authStore.user.uid,
          createdAt: serverTimestamp()
        };

        const docRef = await addDoc(collection(db, 'projects'), projectToAdd);
        
        const newProject = {
          id: docRef.id,
          ...projectToAdd,
          createdAt: Timestamp.now()
        };
        
        this.projects.push(newProject);
        return docRef.id;
      } catch (error) {
        throw error;
      }
    },

    async updateProject({ projectId, data }) {
      try {
        const projectRef = doc(db, 'projects', projectId);
        await updateDoc(projectRef, data);
        
        const index = this.projects.findIndex(p => p.id === projectId);
        if (index !== -1) {
          this.projects[index] = { ...this.projects[index], ...data };
        }
      } catch (error) {
        throw error;
      }
    },

    async deleteProject(projectId) {
      try {
        await deleteDoc(doc(db, 'projects', projectId));
        this.projects = this.projects.filter(p => p.id !== projectId);
        
        // Clean up associated tasks
        const q = query(collection(db, 'tasks'), where('projectId', '==', projectId));
        const querySnapshot = await getDocs(q);
        const deletePromises = querySnapshot.docs.map(taskDoc => deleteDoc(doc(db, 'tasks', taskDoc.id)));
        await Promise.all(deletePromises);
        
        this.tasks = this.tasks.filter(t => t.projectId !== projectId);
      } catch (error) {
        throw error;
      }
    },

    async fetchTasks(projectId) {
      try {
        this.loadingTasks = true;
        const q = query(collection(db, 'tasks'), where('projectId', '==', projectId));
        const querySnapshot = await getDocs(q);
        
        this.tasks = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
      } catch (error) {
        throw error;
      } finally {
        this.loadingTasks = false;
      }
    },

    async addTask({ projectId, taskData }) {
      try {
        const taskToAdd = {
          ...taskData,
          projectId,
          createdAt: serverTimestamp()
        };

        const docRef = await addDoc(collection(db, 'tasks'), taskToAdd);
        
        this.tasks.push({
          id: docRef.id,
          ...taskToAdd,
          createdAt: Timestamp.now()
        });
      } catch (error) {
        throw error;
      }
    },

    async updateTask({ taskId, data }) {
      try {
        const taskRef = doc(db, 'tasks', taskId);
        await updateDoc(taskRef, data);
        
        const index = this.tasks.findIndex(t => t.id === taskId);
        if (index !== -1) {
          this.tasks[index] = { ...this.tasks[index], ...data };
        }
      } catch (error) {
        throw error;
      }
    },

    async deleteTask({ taskId }) {
      try {
        await deleteDoc(doc(db, 'tasks', taskId));
        this.tasks = this.tasks.filter(t => t.id !== taskId);
      } catch (error) {
        throw error;
      }
    }
  }
});