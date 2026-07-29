/* ==========================================================================
   GALLERY.JS
   Charge les médias depuis data/media.json, génère la grille, gère les
   filtres (Vente/Location/Villa/Appartement/Terrain/Immeuble) et pilote
   la lightbox plein écran (photos + vidéos), avec navigation clavier.

   NOTE IMPORTANTE : le chargement via fetch() de data/media.json nécessite
   que le site soit servi via http(s) (ex: GitHub Pages, Netlify, ou un
   serveur local). Ouvrir index.html/galerie.html directement en double-clic
   (protocole file://) bloquera le fetch à cause des restrictions CORS du
   navigateur. C'est normal, et cela fonctionnera dès la mise en ligne.
   ========================================================================== */

(function () {
  'use strict';

  const grid = document.getElementById('galleryGrid');
  const emptyState = document.getElementById('galleryEmpty');
  const filterButtons = document.querySelectorAll('.gallery-filter');

  if (!grid) return;

  let mediaItems = [];
  let currentFilter = 'all';
  let currentLightboxIndex = 0;
  let filteredItems = [];

  // ---------- Icônes SVG réutilisées ----------
  const ICONS = {
    play: '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor" stroke="none"/></svg>',
    zoom: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35" stroke-linecap="round"/></svg>',
    videoBadge: '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>'
  };

  // ---------- 1. Chargement des données ----------
  fetch('data/media.json')
    .then(function (res) {
      if (!res.ok) throw new Error('Impossible de charger la galerie');
      return res.json();
    })
    .then(function (data) {
      mediaItems = data;
      renderGrid('all');
    })
    .catch(function (err) {
      grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:var(--color-text-muted);">La galerie n\'a pas pu être chargée. Réessayez plus tard.</p>';
      console.error(err);
    });

  // ---------- 2. Rendu de la grille ----------
  function renderGrid(filter) {
    filteredItems = filter === 'all'
      ? mediaItems.slice()
      : mediaItems.filter(function (item) {
          return item.category === filter || item.operation === filter || item.type === filter;
        });

    grid.innerHTML = '';

    if (!filteredItems.length) {
      emptyState.classList.add('is-visible');
      return;
    }
    emptyState.classList.remove('is-visible');

    filteredItems.forEach(function (item, index) {
      const el = document.createElement('div');
      const sizeClass = item.size === 'wide' ? ' gallery-item--wide' : item.size === 'tall' ? ' gallery-item--tall' : '';
      el.className = 'gallery-item' + sizeClass;
      el.setAttribute('tabindex', '0');
      el.setAttribute('role', 'button');
      el.setAttribute('aria-label', 'Voir ' + item.title);

      const thumbSrc = item.type === 'video' ? item.thumbnail : item.src;

      el.innerHTML =
        '<img src="' + thumbSrc + '" alt="' + item.title + '" loading="lazy" width="400" height="300">' +
        (item.type === 'video' ? '<span class="gallery-item__badge">' + ICONS.videoBadge + ' Vidéo</span>' : '') +
        '<div class="gallery-item__overlay">' +
          '<span class="gallery-item__icon">' + (item.type === 'video' ? ICONS.play : ICONS.zoom) + '</span>' +
        '</div>' +
        '<p class="gallery-item__caption">' + item.title + ' — ' + item.location + '</p>';

      el.addEventListener('click', function () {
        openLightbox(index);
      });
      el.addEventListener('keypress', function (e) {
        if (e.key === 'Enter' || e.key === ' ') openLightbox(index);
      });

      grid.appendChild(el);
    });
  }

  // ---------- 3. Filtres ----------
  filterButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      filterButtons.forEach(function (b) { b.classList.remove('is-active'); });
      btn.classList.add('is-active');
      currentFilter = btn.getAttribute('data-filter');
      renderGrid(currentFilter);
    });
  });

  // ---------- 4. Lightbox ----------
  const lightbox = document.getElementById('lightbox');
  const lightboxMediaWrap = document.getElementById('lightboxMediaWrap');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const btnClose = document.getElementById('lightboxClose');
  const btnPrev = document.getElementById('lightboxPrev');
  const btnNext = document.getElementById('lightboxNext');

  function openLightbox(index) {
    currentLightboxIndex = index;
    renderLightboxMedia();
    lightbox.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('is-open');
    lightboxMediaWrap.innerHTML = ''; // stoppe toute vidéo en cours de lecture
    document.body.style.overflow = '';
  }

  function renderLightboxMedia() {
    const item = filteredItems[currentLightboxIndex];
    if (!item) return;

    lightboxMediaWrap.innerHTML = item.type === 'video'
      ? '<video src="' + item.src + '" controls autoplay></video>'
      : '<img src="' + item.src + '" alt="' + item.title + '">';

    lightboxCaption.textContent = item.title + ' — ' + item.location;
  }

  function showNext() {
    currentLightboxIndex = (currentLightboxIndex + 1) % filteredItems.length;
    renderLightboxMedia();
  }

  function showPrev() {
    currentLightboxIndex = (currentLightboxIndex - 1 + filteredItems.length) % filteredItems.length;
    renderLightboxMedia();
  }

  if (btnClose) btnClose.addEventListener('click', closeLightbox);
  if (btnNext) btnNext.addEventListener('click', showNext);
  if (btnPrev) btnPrev.addEventListener('click', showPrev);

  // Ferme au clic en dehors du média
  if (lightbox) {
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });
  }

  // Navigation clavier : Echap pour fermer, flèches pour naviguer
  document.addEventListener('keydown', function (e) {
    if (!lightbox || !lightbox.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowRight') showNext();
    if (e.key === 'ArrowLeft') showPrev();
  });
})();
