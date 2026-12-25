import { $, CITIES, api, detectLive, duration, el, fmtDate, fmtTime, loadTrips, money, state, toDate } from './shared.js';
import { mountLayout, syncAccountNavigation } from './layout.js';

mountLayout();
syncAccountNavigation();
const params = new URLSearchParams(location.search);
const fromSelect = $('#routeFrom');
const toSelect = $('#routeTo');
const anyOrigin = el('option', { value: '' }, 'Any city');
const anyDestination = el('option', { value: '' }, 'Any destination');
fromSelect.append(anyOrigin.cloneNode(true));
toSelect.append(anyDestination);
CITIES.forEach(city => {
  fromSelect.append(el('option', { value: city }, city));
  toSelect.append(el('option', { value: city }, city));
});
if (CITIES.includes(params.get('from'))) fromSelect.value = params.get('from');
if (CITIES.includes(params.get('to'))) toSelect.value = params.get('to');
if (params.get('date')) $('#routeDate').value = params.get('date');
if (['1', '2', '3', '4', '5', '6'].includes(params.get('pax'))) $('#routePax').value = params.get('pax');

let trips = [];
let originFilter = '';
let visibleCount = 9;
let currentFilters = {};

function renderStatus() {
  const status = $('#routesStatus');
  status.textContent = '';
  if (state.live) status.append(el('span', { class: 'pill pill-live' }, 'Live availability'), ' Seats and prices come from the BoSoNa booking system.');
  else status.append(el('span', { class: 'pill pill-sample' }, 'Sample data'), ' The booking server is not connected, so these routes, prices and seats are examples only.');
}

function bookingUrl(trip) {
  const query = new URLSearchParams({
    trip: trip.id,
    from: trip.from,
    to: trip.to,
    date: trip.departAt.slice(0, 10),
    pax: $('#routePax').value
  });
  return 'booking.html?' + query;
}

function routeCard(trip) {
  const availableSeats = Number(trip.availableSeats || 0);
  const low = availableSeats <= 6;
  return el('article', { class: 'card route reveal in' },
    el('div', { class: 'route-top' },
      el('div', { class: 'route-city' },
        el('span', {}, trip.from),
        el('span', { class: 'route-arrow', 'aria-hidden': 'true' }, '→'),
        el('span', {}, trip.to)),
      el('span', { class: 'route-date' }, fmtDate(trip.departAt))),
    el('div', { class: 'timeline' },
      el('div', {}, el('b', {}, fmtTime(trip.departAt)), el('small', {}, 'Departs')),
      el('div', { class: 'line' }, el('em', {}, duration(trip.departAt, trip.arriveAt))),
      el('div', { style: 'text-align:right' }, el('b', {}, fmtTime(trip.arriveAt)), el('small', {}, 'Arrives'))),
    el('div', { class: 'route-meta' },
      ...(trip.company ? [el('span', { class: 'route-company' }, trip.company)] : []),
      el('span', { class: 'route-type' }, trip.busType),
      el('span', { class: 'seats' + (low ? ' low' : '') },
        `${availableSeats} seat${availableSeats === 1 ? '' : 's'} ${state.live ? 'available' : 'available (sample)'}`)),
    el('div', { class: 'route-foot' },
      el('div', { class: 'price' }, money(trip.price), el('small', {}, ' / seat')),
      el('a', { class: 'btn btn-primary' + (availableSeats < 1 ? ' disabled-link' : ''), href: availableSeats < 1 ? '#' : bookingUrl(trip), 'aria-disabled': availableSeats < 1 ? 'true' : 'false' }, availableSeats < 1 ? 'Sold out' : 'Book Now')));
}

function renderFilters() {
  const box = $('#routeFilter');
  box.textContent = '';
  ['All', ...CITIES].forEach(city => box.append(el('button', {
    class: 'chip' + ((originFilter || 'All') === city ? ' on' : ''),
    type: 'button',
    'aria-pressed': String((originFilter || 'All') === city),
    onclick: () => {
      originFilter = city === 'All' ? '' : city;
      renderFilters();
      renderTrips();
    }
  }, city === 'All' ? 'All routes' : city)));
}

function renderTrips() {
  const grid = $('#routeGrid');
  const empty = $('#routeEmpty');
  const selected = trips.filter(trip => !originFilter || trip.from === originFilter);
  const count = currentFilters.from || currentFilters.to || currentFilters.date ? selected.length : visibleCount;
  const shown = selected.slice(0, count);
  grid.replaceChildren(...shown.map(routeCard));
  empty.hidden = selected.length > 0;
  $('#loadMore').hidden = selected.length <= shown.length;
  if (selected.length > 0) {
    document.querySelectorAll('.reveal:not(.in)').forEach(node => node.classList.add('in'));
  }
}

async function searchRoutes(filters, { updateUrl = false } = {}) {
  currentFilters = filters;
  originFilter = '';
  visibleCount = 9;
  $('#routeSearchError').textContent = '';
  try {
    trips = await loadTrips(filters);
    $('#routeEmpty').textContent = filters.from && filters.to && filters.date
      ? `No buses found for ${filters.from} → ${filters.to} on ${filters.date}. Try another date.`
      : 'No buses match your search. Try another date or route.';
    renderFilters();
    renderTrips();
    if (updateUrl) {
      const query = new URLSearchParams(Object.entries(filters).filter(([, value]) => value));
      const queryString = query.toString();
      history.replaceState(null, '', queryString ? 'routes.html?' + queryString : 'routes.html');
    }
  } catch (error) {
    trips = [];
    renderTrips();
    $('#routeSearchError').textContent = error.message;
  }
}

$('#routeSearch').addEventListener('submit', async event => {
  event.preventDefault();
  if (fromSelect.value && toSelect.value && fromSelect.value === toSelect.value) {
    $('#routeSearchError').textContent = 'Please choose two different cities.';
    return;
  }
  await searchRoutes({
    from: fromSelect.value,
    to: toSelect.value,
    date: $('#routeDate').value,
    pax: $('#routePax').value
  }, { updateUrl: true });
});

$('#loadMore').addEventListener('click', () => {
  visibleCount += 9;
  renderTrips();
});

await detectLive();
renderStatus();
await searchRoutes({
  from: fromSelect.value,
  to: toSelect.value,
  date: $('#routeDate').value,
  pax: $('#routePax').value
});
