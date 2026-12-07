(() => {
  const wall = document.querySelector('#photo-wall');
  const dialog = document.querySelector('#photo-viewer');
  const viewerImage = document.querySelector('#photo-viewer-image');
  const caption = document.querySelector('#photo-viewer-caption');
  const counter = document.querySelector('#photo-viewer-counter');
  let current = 0;
  let gestureStart;
  const thumbnailObserver = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const image = entry.target;
      const source = image.dataset.thumbnail;
      const preload = new Image();
      preload.src = source;
      preload.decode().then(() => { image.src = source; }).catch(() => {});
      thumbnailObserver.unobserve(image);
    });
  }, { rootMargin: '600px 0px' }) : null;

  galleryPhotos.forEach((photo, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'photo-card';
    button.dataset.photoIndex = index;
    button.style.aspectRatio = `${photo.width} / ${photo.height}`;
    button.style.paddingTop = '0';
    button.setAttribute('aria-label', `查看照片：${photo.alt}`);
    const image = document.createElement('img');
    image.src = photo.preview || photo.thumb;
    image.dataset.thumbnail = photo.thumb;
    image.width = photo.width;
    image.height = photo.height;
    image.alt = photo.alt;
    image.loading = 'eager';
    image.decoding = 'async';
    image.addEventListener('error', () => { image.src = photo.preview || photo.thumb; });
    if (thumbnailObserver) thumbnailObserver.observe(image);
    button.appendChild(image);
    button.addEventListener('click', () => openPhoto(index));
    wall.appendChild(button);
  });

  function updatePhoto() {
    const index = current;
    const photo = galleryPhotos[index];
    viewerImage.src = photo.preview || photo.thumb;
    viewerImage.alt = photo.alt;
    caption.textContent = photo.alt;
    counter.textContent = `${index + 1} / ${galleryPhotos.length}`;
    const full = new Image();
    full.src = photo.full;
    full.decode().then(() => {
      if (current === index) viewerImage.src = photo.full;
    }).catch(() => {});
  }

  function openPhoto(index) {
    current = index;
    updatePhoto();
    if (!dialog.open) dialog.showModal();
    document.body.classList.add('photo-open');
  }

  function move(direction) {
    current = (current + direction + galleryPhotos.length) % galleryPhotos.length;
    updatePhoto();
  }

  document.querySelector('#photo-viewer-close').addEventListener('click', () => dialog.close());
  document.querySelector('#photo-viewer-previous').addEventListener('click', () => move(-1));
  document.querySelector('#photo-viewer-next').addEventListener('click', () => move(1));
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    document.body.classList.remove('photo-open');
    document.querySelector(`[data-photo-index="${current}"]`)?.focus();
  });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); move(-1); }
    else if (event.key === 'ArrowRight') { event.preventDefault(); move(1); }
  });
  const figure = document.querySelector('#photo-viewer-figure');
  figure.addEventListener('pointerdown', event => {
    gestureStart = { x: event.clientX, y: event.clientY, id: event.pointerId };
    figure.setPointerCapture(event.pointerId);
  });
  figure.addEventListener('pointerup', event => {
    if (!gestureStart || gestureStart.id !== event.pointerId) return;
    const deltaX = event.clientX - gestureStart.x;
    const deltaY = event.clientY - gestureStart.y;
    if (Math.abs(deltaX) > 56 && Math.abs(deltaX) > Math.abs(deltaY)) move(deltaX < 0 ? 1 : -1);
    gestureStart = undefined;
  });
  figure.addEventListener('pointercancel', () => { gestureStart = undefined; });
})();
