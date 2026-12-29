import { $, CITIES, DESTS, assetHref, el, pageHref, ymd } from './shared.js';
import { cityNamesKm, destinationNamesKm, destinationTextsKm, getLanguage, mountLayout } from './layout.js';

mountLayout();
const from = $('#from');
const to = $('#to');
CITIES.forEach(city => {
  from.append(el('option', { value: city }, city));
  to.append(el('option', { value: city }, city));
});

const params = new URLSearchParams(location.search);
from.value = CITIES.includes(params.get('from')) ? params.get('from') : 'Phnom Penh';
to.value = CITIES.includes(params.get('to')) ? params.get('to') : 'Siem Reap';
const date = $('#date');
const today = new Date();
date.min = ymd(today);
const tomorrow = new Date(today);
tomorrow.setDate(tomorrow.getDate() + 1);
date.value = params.get('date') || ymd(tomorrow);
const lastDate = new Date(today);
lastDate.setDate(lastDate.getDate() + 13);
date.max = ymd(lastDate);
$('#swap').addEventListener('click', () => {
  const current = from.value;
  from.value = to.value;
  to.value = current;
});

$('#searchForm').addEventListener('submit', event => {
  event.preventDefault();
  const error = $('#searchError');
  error.textContent = '';
  if (from.value === to.value) {
    error.textContent = 'Please choose two different cities.';
    return;
  }
  if (!date.value) {
    error.textContent = 'Please choose a travel date.';
    return;
  }
  const query = new URLSearchParams({ from: from.value, to: to.value, date: date.value });
  location.href = pageHref('routes.html?' + query);
});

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
      onclick: () => {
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
  const km = getLanguage() === 'km';
  from.querySelectorAll('option').forEach(option => {
    option.textContent = km ? cityNamesKm[option.value] : option.value;
  });
  to.querySelectorAll('option').forEach(option => {
    option.textContent = km ? cityNamesKm[option.value] : option.value;
  });
  renderDestinations();
}

document.addEventListener('languagechange', applyHomeLanguage);
applyHomeLanguage();

