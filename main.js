document.querySelectorAll('.shot img').forEach((img) => {
  const hide = () => {
    img.closest('.shot').classList.add('missing');
    window.renderPixelUI();
  };
  if (img.complete && img.naturalWidth === 0) {
    hide();
  }
  img.addEventListener('error', hide);
});

const lightbox = document.querySelector('.lightbox');

document.querySelectorAll('.shot').forEach((shot) => {
  shot.addEventListener('click', () => {
    lightbox.querySelector('img').src = shot.dataset.src;
    lightbox.hidden = false;
  });
});

lightbox.addEventListener('click', () => {
  lightbox.hidden = true;
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    lightbox.hidden = true;
  }
});
