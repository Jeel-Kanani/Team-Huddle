import { auth, db } from './firebase-config.js';
import { onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js';
import { collection, query, where, getDocs } from 'https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js';

const profileCard = document.getElementById('profileCard');
const organizedList = document.getElementById('organizedList');

onAuthStateChanged(auth, async (user) => {
  if (!user) { if (profileCard) profileCard.innerHTML = '<p class="text-gray-500">Please sign in to view your profile.</p>'; return; }
  if (profileCard) profileCard.innerHTML = `<h2 class="text-xl font-semibold">${user.displayName || user.email}</h2><p class="text-sm text-gray-500">UID: ${user.uid}</p>`;
  try {
    const q = query(collection(db,'events'), where('organizer','==',user.uid));
    const snap = await getDocs(q);
    const items = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    if (organizedList) organizedList.innerHTML = items.map(i=>`<li class="card p-4 rounded-lg bg-white">${i.title}</li>`).join('') || '<li class="text-gray-500">No events</li>';
  } catch (err) { if (organizedList) organizedList.innerHTML = '<li class="text-gray-500">Failed to load.</li>'; }
});