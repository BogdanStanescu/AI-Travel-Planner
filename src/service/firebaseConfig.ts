// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "ai-travel-planner-67fe9.firebaseapp.com",
  projectId: "ai-travel-planner-67fe9",
  storageBucket: "ai-travel-planner-67fe9.firebasestorage.app",
  messagingSenderId: "302431311738",
  appId: "1:302431311738:web:398cbb9b7538e2afb0e8c3",
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
