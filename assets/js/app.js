import { auth } from './firebase-config.js';
import { onAuthStateChanged, signOut } from 'https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js';

const authLink = document.getElementById('authLink');
const logoutLink = document.getElementById('logoutLink');

onAuthStateChanged(auth, (user) => {
  if (user) {
    if (authLink) { authLink.textContent = user.displayName || user.email; authLink.href = 'profile.html'; }
    if (logoutLink) logoutLink.classList.remove('hidden');
  } else {
    if (authLink) { authLink.textContent = 'Sign in'; authLink.href = 'login.html'; }
    if (logoutLink) logoutLink.classList.add('hidden');
  }
});

if (logoutLink) {
  logoutLink.addEventListener('click', async (e) => {
    e.preventDefault();
    await signOut(auth);
    window.location.href = 'index.html';
  });
}