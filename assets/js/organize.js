import { auth, db } from './firebase-config.js';
import { addDoc, collection, serverTimestamp } from 'https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js';
import { onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js';

let currentUser = null;
onAuthStateChanged(auth, u => currentUser = u);

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('eventForm');
  const msg = document.getElementById('orgMsg');
  const imageInput = document.getElementById('driveLink'); // hidden input
  const uploadBtn = document.getElementById('upload_widget');
  const previewContainer = document.getElementById('preview'); // ✅ match HTML

  // Cloudinary upload widget
  if (uploadBtn) {
    uploadBtn.addEventListener('click', () => {
      cloudinary.openUploadWidget(
        {
          cloudName: "dtydc4qdq",         // your Cloudinary cloud name
          uploadPreset: "unsignedPreset"  // your unsigned preset
        },
        (error, result) => {
          if (!error && result && result.event === "success") {
            const url = result.info.secure_url;
            console.log("Uploaded image:", url);

            // Store URL in hidden input
            imageInput.value = url;

            // Update button text
            uploadBtn.textContent = "Image Uploaded ✅";

            // Show preview
            previewContainer.innerHTML = `
              <img src="${url}" alt="Event Image" 
                   style="max-width:200px; margin-top:10px; border-radius:8px; box-shadow:0 2px 6px rgba(0,0,0,0.2);">
            `;
          }
        }
      );
    });
  }

  if (!form) return;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!currentUser) { msg.textContent = 'Please sign in to create events.'; return; }
    msg.textContent = 'Publishing...';

    try {
      const data = {
        title: document.getElementById('title').value.trim(),
        date: document.getElementById('date').value,
        time: document.getElementById('time').value,
        location: document.getElementById('location').value.trim(),
        lat: parseFloat(document.getElementById('lat').value) || null,
        lng: parseFloat(document.getElementById('lng').value) || null,
        category: document.getElementById('category').value,
        price: parseFloat(document.getElementById('price').value) || 0,
        description: document.getElementById('description').value.trim(),
        image: imageInput.value, // Cloudinary URL
        organizer: currentUser.uid,
        createdAt: serverTimestamp(),
        currentParticipants: 0
      };

      await addDoc(collection(db, 'events'), data);
      msg.textContent = 'Event created! Redirecting...';
      form.reset();
      previewContainer.innerHTML = ""; // clear preview after submit
      setTimeout(() => window.location.href = 'events.html', 800);
    } catch (err) {
      msg.textContent = err.message;
    }
  });
});
