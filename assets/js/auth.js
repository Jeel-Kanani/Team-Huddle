import { auth, db, googleProvider, githubProvider, facebookProvider } from './firebase-config.js';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signInWithPopup, setPersistence, browserLocalPersistence } from 'https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js';
import { doc, setDoc, serverTimestamp } from 'https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js';

const regForm = document.getElementById('registerForm');
const loginForm = document.getElementById('loginForm');
const googleBtn = document.getElementById('googleBtn');
const facebookBtn = document.getElementById('facebookBtn');
const githubBtn = document.getElementById('githubBtn');
const authMsg = document.getElementById('authMsg');
const regMsg = document.getElementById('regMsg');

// Helper: redirect user smartly
function smartRedirect() {
  const redirectAfterLogin = sessionStorage.getItem("redirectAfterLogin") || "index.html";
  sessionStorage.removeItem("redirectAfterLogin");
  window.location.href = redirectAfterLogin;
}

if (regForm) {
  regForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const pwd = document.getElementById('regPassword').value;
    try {
      await setPersistence(auth, browserLocalPersistence);
      const cred = await createUserWithEmailAndPassword(auth, email, pwd);
      await setDoc(doc(db, 'users', cred.user.uid), { name, email, createdAt: serverTimestamp() });
      smartRedirect();
    } catch (err) {
      if (regMsg) regMsg.textContent = err.message;
    }
  });
}

if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value.trim();
    const pwd = document.getElementById('loginPassword').value;
    try {
      await setPersistence(auth, browserLocalPersistence);
      await signInWithEmailAndPassword(auth, email, pwd);
      smartRedirect();
    } catch (err) {
      if (authMsg) authMsg.textContent = err.message;
    }
  });
}

const socialLogin = async (provider) => {
  try {
    await setPersistence(auth, browserLocalPersistence);
    const cred = await signInWithPopup(auth, provider);
    await setDoc(doc(db, 'users', cred.user.uid), {
      name: cred.user.displayName || '',
      email: cred.user.email || '',
      createdAt: serverTimestamp()
    }, { merge: true });
    smartRedirect();
  } catch (err) {
    if (authMsg) authMsg.textContent = err.message;
  }
}

if (googleBtn) googleBtn.addEventListener('click', () => socialLogin(googleProvider));
if (facebookBtn) facebookBtn.addEventListener('click', () => socialLogin(facebookProvider));
if (githubBtn) githubBtn.addEventListener('click', () => socialLogin(githubProvider));
