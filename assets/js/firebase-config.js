import { initializeApp } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-app.js";
import { getAuth, GoogleAuthProvider, GithubAuthProvider, FacebookAuthProvider } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-storage.js";

const firebaseConfig = {
  apiKey: "AIzaSyCkLlqaJBj4BNGp7nRKE0L02UANcRWlyBg",
  authDomain: "team-huddle-ff52b.firebaseapp.com",
  projectId: "team-huddle-ff52b",
  storageBucket: "team-huddle-ff52b.appspot.com", // must use this
  messagingSenderId: "324035147221",
  appId: "1:324035147221:web:171a3c6e121f92b50c395c",
  measurementId: "G-XW8WFWTTKE"
};


const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const githubProvider = new GithubAuthProvider();
export const facebookProvider = new FacebookAuthProvider();
export const db = getFirestore(app);
export const storage = getStorage(app);
