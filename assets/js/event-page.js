import { db } from './firebase-config.js';
import { doc, getDoc } from 'https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js';

function qs(name) { return new URL(window.location.href).searchParams.get(name); }
const id = qs('id');
const container = document.getElementById('eventDetailSection');

async function loadFromFirestore(docId) {
  try {
    const ref = doc(db, 'events', docId);
    const snap = await getDoc(ref);
    if (snap.exists()) return { id: snap.id, ...snap.data() };
  } catch (err) {
    console.warn('Firestore event load failed', err.message);
  }
  return null;
}

async function render() {
  if (!container) return;
  container.innerHTML = '<p class="text-gray-500">Loading...</p>';
  const e = await loadFromFirestore(id) || (typeof EVENTS !== 'undefined' ? EVENTS.find(x => String(x.id) === String(id)) : null);
  if (!e) { container.innerHTML = '<p class="text-gray-500">Event not found.</p>'; return; }
  container.innerHTML = `
    <div class="grid lg:grid-cols-2 gap-6">
      <div class="rounded-xl overflow-hidden border"><img src="${e.image || 'https://via.placeholder.com/800x500'}" class="w-full h-96 object-cover"/></div>
      <div>
        <h1 class="text-2xl font-bold">${e.title}</h1>
        <p class="text-gray-500 mt-2">${e.date || ''} ${e.time ? '• ' + e.time : ''}</p>
        <p class="mt-4 text-gray-700">${e.description || ''}</p>
        <div class="mt-4"><p class="font-medium">Location</p><p class="text-gray-600">${e.location || ''}</p></div>
        <div id="mapContainer" class="mt-4"></div>
      </div>
    </div>`;

  if (e.lat && e.lng) {
    const mapContainer = document.getElementById('mapContainer');
    if (mapContainer) {
      const mapDiv = document.createElement('div');
      mapDiv.id = 'mapid';
      mapDiv.style.height = '300px';
      mapContainer.appendChild(mapDiv);
      const map = L.map('mapid').setView([e.lat, e.lng], 15);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap contributors' }).addTo(map);
      L.marker([e.lat, e.lng]).addTo(map);
    }
  }
}
render();