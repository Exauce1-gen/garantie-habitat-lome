/* ==========================================================================
   FILTERS.JS
   Charge les biens depuis data/properties.json, génère les cartes, et
   gère le filtrage par type (Vente/Location/Villa/Appartement/Terrain/
   Immeuble). Chaque carte inclut un bouton WhatsApp pré-rempli avec le
   nom du bien pour faciliter le premier contact.

   NOTE : nécessite que le site soit servi en http(s) (voir gallery.js).
   ========================================================================== */

(function () {
  'use strict';

  const grid = document.getElementById('propertiesGrid');
  const emptyState = document.getElementById('propertiesEmpty');
  const filterButtons = document.querySelectorAll('.properties__filters .gallery-filter');

  if (!grid) return;

  let properties = [];

  const LOCATION_ICON = '<svg viewBox="0 0 24 24"><path d="M12 21s7-6.5 7-11.5a7 7 0 10-14 0C5 14.5 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.3"/></svg>';

  fetch('data/properties.json')
    .then(function (res) {
      if (!res.ok) throw new Error('Impossible de charger les biens');
      return res.json();
    })
    .then(function (data) {
      properties = data;
      renderProperties('all');
    })
    .catch(function (err) {
      grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:var(--color-text-muted);">Les biens n\'ont pas pu être chargés. Réessayez plus tard.</p>';
      console.error(err);
    });

  function renderProperties(filter) {
    const filtered = filter === 'all'
      ? properties
      : properties.filter(function (p) { return p.type === filter || p.operation === filter; });

    grid.innerHTML = '';

    if (!filtered.length) {
      emptyState.classList.add('is-visible');
      return;
    }
    emptyState.classList.remove('is-visible');

    filtered.forEach(function (property) {
      const card = document.createElement('article');
      card.className = 'property-card';

      const whatsappMessage = encodeURIComponent(
        'Bonjour, je suis intéressé(e) par le bien : ' + property.title + ' (' + property.location + ').'
      );

      card.innerHTML =
        '<div class="property-card__image-wrap">' +
          '<img src="' + property.image + '" alt="' + property.title + '" loading="lazy" width="400" height="300">' +
          '<span class="property-card__badge property-card__badge--' + property.operation + '">' +
            (property.operation === 'vente' ? 'À vendre' : 'À louer') +
          '</span>' +
        '</div>' +
        '<div class="property-card__body">' +
          '<p class="property-card__type">' + capitalize(property.type) + '</p>' +
          '<h3 class="property-card__title">' + property.title + '</h3>' +
          '<p class="property-card__location">' + LOCATION_ICON + ' ' + property.location + '</p>' +
          '<div class="property-card__footer">' +
            '<span class="property-card__price">' + property.price + '</span>' +
            '<a href="https://wa.me/22896462121?text=' + whatsappMessage + '" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp">' +
              '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.29-1.39a9.9 9.9 0 0 0 4.75 1.21h.01c5.46 0 9.9-4.45 9.9-9.91C21.96 6.45 17.5 2 12.04 2zm4.52 14.13c-.25 0-1.47-.72-1.7-.81-.23-.08-.4-.12-.56.13-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.04-.38-1.98-1.22-.73-.65-1.23-1.46-1.37-1.7-.14-.25-.02-.39.11-.51.11-.11.25-.29.37-.43.12-.15.16-.25.25-.42.08-.17.04-.31-.02-.44-.06-.12-.56-1.35-.77-1.85-.2-.48-.41-.42-.56-.43-1.02-.05-1.15.31-1.15 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.24 3.74 1.66.72 2.31.65 2.97.54.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.07.14-1.18-.06-.11-.23-.17-.48-.29z"/></svg>' +
              'WhatsApp' +
            '</a>' +
          '</div>' +
        '</div>';

      grid.appendChild(card);
    });
  }

  function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  filterButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      filterButtons.forEach(function (b) { b.classList.remove('is-active'); });
      btn.classList.add('is-active');
      renderProperties(btn.getAttribute('data-filter'));
    });
  });
})();
