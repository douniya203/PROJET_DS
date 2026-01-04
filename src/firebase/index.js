import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBVEFF2ijA0GfXOTFlTXA7OJYaWbs1QdDw",
  authDomain: "vue-fire-auth-61b5e.firebaseapp.com",
  projectId: "vue-fire-auth-61b5e",
  storageBucket: "vue-fire-auth-61b5e.firebasestorage.app",
  messagingSenderId: "375322679760",
  appId: "1:375322679760:web:badda6d20ddcc6b18d41d5",
  measurementId: "G-D6EYKPP7Z7"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { auth, db };