import { db } from './firebase-config.js';
import { collection, getDocs, query, orderBy } from 'https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js';

const grid = document.getElementById('eventsGrid') || document.getElementById('eventsGridPage');
const empty = document.getElementById('emptyState') || document.getElementById('emptyStatePage');
const searchInput = document.getElementById('searchInput') || document.getElementById('searchInputEvents');
const categorySelect = document.getElementById('categorySelect') || document.getElementById('categorySelectEvents');

let allEvents = [];

// ✅ Convert Google Drive links to direct image links
function convertDriveLink(link) {
  if (!link) return '';
  if (link.includes("drive.google.com")) {
    const m = link.match(/[-\w]{25,}/);
    if (m) return `https://drive.google.com/uc?export=view&id=${m[0]}`;
  }
  return link; // normal .jpg/.png works as-is
}

function render(list) {
  if (!grid) return;
  grid.innerHTML = '';
  if (!list.length) {
    if (empty) empty.classList.remove('hidden');
    return;
  }
  if (empty) empty.classList.add('hidden');

  list.forEach(e => {
    const a = document.createElement('a');
    a.href = `event.html?id=${encodeURIComponent(e.id)}`;
    a.className = 'block rounded-2xl overflow-hidden bg-white p-0 border';

    // ✅ handle images safely
    const imgSrc = convertDriveLink(e.image) || 'assets/default-event.jpg';

    a.innerHTML = `
      <div class="h-44 w-full bg-gray-100 overflow-hidden">
        <img src="${imgSrc}" 
             class="w-full h-full object-cover"
             onerror="this.onerror=null;this.src='assets/default-event.jpg';" />
      </div>
      <div class="p-4">
        <div class="flex items-center justify-between text-sm text-gray-500">
          <span class="uppercase text-xs">${e.category || ''}</span>
          <span class="font-semibold">${e.price === 0 ? 'Free' : '₹' + (e.price || 0)}</span>
        </div>
        <h3 class="mt-2 font-semibold">${e.title}</h3>
        <p class="mt-1 text-sm text-gray-500">${e.location || ''}</p>
      </div>
    `;
    grid.appendChild(a);
  });
}

async function loadFromFirestore() {
  try {
    const q = query(collection(db, 'events'), orderBy('date', 'asc'));
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch (err) {
    console.warn('Firestore load failed:', err.message);
    return null;
  }
}

async function init() {
  const items = await loadFromFirestore();
  if (items && items.length) {
    allEvents = items;
    render(allEvents);
  } else if (typeof EVENTS !== 'undefined') {
    allEvents = EVENTS;
    render(allEvents);
  } else {
    render([]);
  }

  // ✅ Always show all predefined categories
  if (categorySelect) {
    const fixedCategories = [
      "Category", // default placeholder
      "All",
      "Tech",
      "Cultural",
      "Sports",
      "Entrepreneurship",
      "Finance",
      "Environment",
      "Workshops",
      "Competitions",
      "Festivals",
      "Other"
    ];

    const dbCategories = allEvents.map(e => e.category).filter(Boolean);

    const cats = [...new Set([...fixedCategories, ...dbCategories])];

    categorySelect.innerHTML = cats
      .map(c => `<option value="${c.toLowerCase()}">${c}</option>`)
      .join("");
  }
}

function applyFilters() {
  const term = (searchInput?.value || '').toLowerCase().trim();
  const cat = (categorySelect?.value || 'all');

  let list = [...allEvents];

  if (term)
    list = list.filter(
      e =>
        (e.title || '').toLowerCase().includes(term) ||
        (e.description || '').toLowerCase().includes(term) ||
        (e.location || '').toLowerCase().includes(term)
    );

  if (cat !== 'all' && cat !== 'category')
    list = list.filter(e => (e.category || '').toLowerCase() === cat);

  render(list);
}

if (searchInput) searchInput.addEventListener('input', applyFilters);
if (categorySelect) categorySelect.addEventListener('change', applyFilters);

init();
