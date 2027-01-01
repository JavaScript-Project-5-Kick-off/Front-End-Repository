import { $, DESTS, assetHref, el, pageHref, state } from './shared.js';
import { destinationNamesKm, destinationTextsKm, getLanguage, mountLayout, syncAccountNavigation } from './layout.js';

mountLayout();
syncAccountNavigation();
const destinationGrid = $('#destGrid');
const favoritesKey = 'bosona_favorite_destinations';

function getFavorites() {
  try {
    return new Set(JSON.parse(localStorage.getItem(favoritesKey) || '[]'));
  } catch {
    return new Set();
  }
}

function saveFavorites(favorites) {
  localStorage.setItem(favoritesKey, JSON.stringify([...favorites]));
}

function renderDestinations() {
  destinationGrid.textContent = '';
  const km = getLanguage() === 'km';
  DESTS.forEach(destination => {
    const favorites = getFavorites();
    const favoriteButton = el('button', {
      class: `btn btn-secondary favorite-btn${favorites.has(destination.name) ? ' favorite-active' : ''}`,
      type: 'button',
      'aria-pressed': String(favorites.has(destination.name)),
      onclick: async () => {
        state.token = localStorage.getItem('bosona_token') || '';
        const user = await syncAccountNavigation();
        if (!user) {
          location.href = pageHref('account.html');
          return;
        }
        const saved = getFavorites();
        if (saved.has(destination.name)) saved.delete(destination.name);
        else saved.add(destination.name);
        saveFavorites(saved);
        const active = saved.has(destination.name);
        favoriteButton.classList.toggle('favorite-active', active);
        favoriteButton.setAttribute('aria-pressed', String(active));
        favoriteButton.replaceChildren(
          el('span', { class: 'favorite-icon', 'aria-hidden': 'true' }, active ? '♥' : '♡'),
          el('span', {}, km ? (active ? 'បានចូលចិត្ត' : 'ចូលចិត្ត') : (active ? 'Favorited' : 'Favorite'))
        );
      }
    });
    favoriteButton.append(
      el('span', { class: 'favorite-icon', 'aria-hidden': 'true' }, favorites.has(destination.name) ? '♥' : '♡'),
      el('span', {}, km ? (favorites.has(destination.name) ? 'បានចូលចិត្ត' : 'ចូលចិត្ត') : (favorites.has(destination.name) ? 'Favorited' : 'Favorite'))
    );

    const name = km ? destinationNamesKm[destination.name] : destination.name;
    const text = km ? destinationTextsKm[destination.name] : destination.text;
    destinationGrid.append(
      el('article', { class: 'card dest reveal in' },
        el('div', {
          class: 'dest-img',
          style: `--img:url(${assetHref('img/destinations/' + destination.img)});--c1:${destination.c1};--c2:${destination.c2}`,
          role: 'img',
          'aria-label': name
        }, el('span', {}, km ? 'កម្ពុជា' : 'Cambodia')),
        el('div', { class: 'dest-body' },
          el('h3', {}, name),
          el('p', {}, text),
          favoriteButton)
      )
    );
  });
}

function applyHomeLanguage() {
  renderDestinations();
}

document.addEventListener('languagechange', applyHomeLanguage);
applyHomeLanguage();

