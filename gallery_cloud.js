// ---------------------------
// RELOJ EN TIEMPO REAL
// ---------------------------
function updateClock() {
  const now = new Date();
  const timeStr = now.toLocaleTimeString('es-ES', {
    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
  });
  const clockEl = document.getElementById('current-time');
  if (clockEl) clockEl.textContent = timeStr;
}

function initWidget() {
  updateClock();
  setInterval(updateClock, 1000);
}

document.addEventListener('DOMContentLoaded', initWidget);

// ---------------------------
// ZOOM DELEGADO PARA IMÁGENES/VIDEOS
// ---------------------------
function setupDelegatedZoom() {
  const imageSpace = document.getElementById("imageSpace");
  const modal = document.getElementById("imageModal");
  const zoomedMediaContainer = document.getElementById("zoomedMediaContainer");
  const externalCloseBtn = document.getElementById("modalClose");

  if (!imageSpace || !modal) return;

  imageSpace.addEventListener('dblclick', (e) => {
    const target = e.target;
    if (!target || (target.tagName !== 'IMG' && target.tagName !== 'VIDEO')) return;

    zoomedMediaContainer.innerHTML = '';

    if (target.tagName === 'VIDEO') {
      const v = document.createElement('video');
      v.src = target.currentSrc || target.src;
      v.controls = true;
      v.autoplay = true;
      v.muted = false;
      v.style.maxWidth = '90vw';
      v.style.maxHeight = '90vh';
      zoomedMediaContainer.appendChild(v);
    } else {
      const img = document.createElement('img');
      img.src = target.currentSrc || target.src;
      img.style.maxWidth = '90vw';
      img.style.maxHeight = '90vh';
      zoomedMediaContainer.appendChild(img);
    }

    modal.style.display = 'block';
    if (externalCloseBtn) {
      externalCloseBtn.style.display = 'flex';
      externalCloseBtn.style.opacity = '1';
    }
  });

  function closeModal() {
    modal.style.display = 'none';
    if (externalCloseBtn) externalCloseBtn.style.display = 'none';
    zoomedMediaContainer.querySelectorAll('video').forEach(v => v.pause());
  }

  const closeBtn = document.querySelector('.close');
  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (externalCloseBtn) externalCloseBtn.addEventListener('click', closeModal);

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeModal();
  });
}

// ---------------------------
// Añadir media al flujo normal
// ---------------------------
async function checkAndAppendMedia(publicId, type = 'image') {
  const base = 'https://res.cloudinary.com/dxeygnscr/image/upload';
  const transform = 'f_auto,q_auto';
  const path = `galeria/${publicId}`;
  const url = type === 'video' ? `${base}/${transform}/${path}.mp4` : `${base}/${transform}/${path}`;

  try {
    const res = await fetch(url, { method: 'HEAD' });
    if (!res.ok) return false;
  } catch {
    // ignoramos errores de HEAD
  }

  const imageSpace = document.getElementById('imageSpace');
  if (!imageSpace) return false;

  if (type === 'video') {
    const v = document.createElement('video');
    v.src = url;
    v.controls = false;
    v.autoplay = true;
    v.muted = true;
    v.loop = true;
    v.preload = 'metadata';
    v.className = 'gallery-video';
    v.style.display = 'block';
    v.style.width = '100%';
    v.style.margin = '0';
    v.onerror = () => v.remove();
    imageSpace.appendChild(v);
    return true;
  } else {
    const img = document.createElement('img');
    img.src = url;
    img.alt = publicId;
    img.loading = 'lazy';
    img.className = 'gallery-img';
    img.style.display = 'block';
    img.style.width = '100%';
    img.style.margin = '0';
    img.onerror = () => img.remove();
    imageSpace.appendChild(img);
    return true;
  }
}

// ---------------------------
// Inicializar galería intercalada por usuarios
// ---------------------------
async function initGalleryIntercalada() {
  const users = ["userA", "userB", "userC", "userD", "userE"]; // prefijos de usuarios
  const maxImagesPerUser = 50; // máximo número de imágenes por usuario

  setupDelegatedZoom();

  // Intercalamos imágenes: primero img1 de todos, luego img2 de todos, ...
  for (let i = 1; i <= maxImagesPerUser; i++) {
    for (const user of users) {
      const publicId = `${user}_img${i}`;
      await checkAndAppendMedia(publicId, "image");
    }
  }
}

document.addEventListener('DOMContentLoaded', initGalleryIntercalada);
