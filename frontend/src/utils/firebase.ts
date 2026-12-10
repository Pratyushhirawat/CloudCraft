import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth"

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "cloudcraftai.firebaseapp.com",
  projectId: "cloudcraftai",
  storageBucket: "cloudcraftai.firebasestorage.app",
  messagingSenderId: "485643337277",
  appId: "1:485643337277:web:2a4aa1bfdcaef601d2b454"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app)

const provider = new GoogleAuthProvider()

export { auth, provider }