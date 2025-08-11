// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCrykMbFrxvdFIQU17BkI1wlyyXDJvZAAM",
  authDomain: "controlinho-app-16a63.firebaseapp.com",
  projectId: "controlinho-app-16a63",
  storageBucket: "controlinho-app-16a63.firebasestorage.app",
  messagingSenderId: "46642926898",
  appId: "1:46642926898:web:551a30979cd9741094b32b"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth();