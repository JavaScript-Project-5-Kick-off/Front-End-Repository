import { $, CITIES, PROVINCES, api, detectLive, duration, el, fmtDate, fmtTime, loadTrips, money, state, toDate } from './shared.js';
import { cityNamesKm, getLanguage, mountLayout, syncAccountNavigation, t } from './layout.js';

mountLayout();
syncAccountNavigation();
const params = new URLSearchParams(location.search);
const fromSelect = $('#routeFrom');
const toSelect = $('#routeTo');
const provinceNames = new Map(PROVINCES.map(province => [province.value, province.name]));
const anyOrigin = el('option', { value: '' }, 'Any city');
const anyDestination = el('option', { value: '' }, 'Any destination');
fromSelect.append(anyOrigin.cloneNode(true));
toSelect.append(anyDestination);
PROVINCES.forEach(({ name, value }) => {
  fromSelect.append(el('option', { value }, name));
  toSelect.append(el('option', { value }, name));
});

function applyRouteLanguage() {
  const km = getLanguage() === 'km';
  anyOrigin.textContent = km ? t('anyCity') : 'Any city';
  anyDestination.textContent = km ? t('anyDestination') : 'Any destination';
  fromSelect.querySelectorAll('option:not([value=""])').forEach(option => {
    const name = provinceNames.get(option.value) || option.value;
    option.textContent = km ? (cityNamesKm[name] || name) : name;
  });
  toSelect.querySelectorAll('option:not([value=""])').forEach(option => {
    const name = provinceNames.get(option.value) || option.value;
    option.textContent = km ? (cityNamesKm[name] || name) : name;
  });
  renderStatus();
  renderFilters();
  renderTrips();
}

function localizeCity(name) {
  return getLanguage() === 'km' ? (cityNamesKm[name] || name) : name;
}

function localDate(value) {
  if (getLanguage() !== 'km') return fmtDate(value);
  return new Intl.DateTimeFormat('km-KH', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).format(toDate(value));
}
if (PROVINCES.some(province => province.value === params.get('from'))) fromSelect.value = params.get('from');
if (PROVINCES.some(province => province.value === params.get('to'))) toSelect.value = params.get('to');
if (params.get('date')) $('#routeDate').value = params.get('date');
let trips = [];
let originFilter = '';
let visibleCount = 9;
let currentFilters = {};

function renderStatus() {
  const status = $('#routesStatus');
  status.textContent = '';
  if (state.live) status.append(
    el('span', { class: 'pill pill-live' }, getLanguage() === 'km' ? t('liveAvailability') : 'Live availability'),
    getLanguage() === 'km' ? ` ${t('liveStatus')}.` : ' Seats and prices come from the BoSoNa booking system.'
  );
  else status.append(
    el('span', { class: 'pill pill-sample' }, getLanguage() === 'km' ? t('sampleStatus') : 'Sample data'),
    getLanguage() === 'km' ? ` ${t('sampleStatusText')}.` : ' The booking server is not connected, so these routes, prices and seats are examples only.'
  );
}

function bookingUrl(trip) {
  const query = new URLSearchParams({
    trip: trip.id,
    from: trip.from,
    to: trip.to,
    date: trip.departAt.slice(0, 10)
  });
  return 'booking.html?' + query;
}

function routeCard(trip) {
  const availableSeats = Number(trip.availableSeats || 0);
  const low = availableSeats <= 6;
  const km = getLanguage() === 'km';
  return el('article', { class: 'card route reveal in' },
    el('div', { class: 'route-top' },
      el('div', { class: 'route-city' },
        el('span', {}, localizeCity(trip.from)),
        el('span', { class: 'route-arrow', 'aria-hidden': 'true' }, '→'),
        el('span', {}, localizeCity(trip.to))),
      el('span', { class: 'route-date' }, localDate(trip.departAt))),
    el('div', { class: 'timeline' },
      el('div', {}, el('b', {}, fmtTime(trip.departAt)), el('small', {}, km ? t('departs') : 'Departs')),
      el('div', { class: 'line' }, el('em', {}, duration(trip.departAt, trip.arriveAt))),
      el('div', { style: 'text-align:right' }, el('b', {}, fmtTime(trip.arriveAt)), el('small', {}, km ? t('arrives') : 'Arrives'))),
    el('div', { class: 'route-meta' },
      ...(trip.company ? [el('span', { class: 'route-company' }, trip.company)] : []),
      el('span', { class: 'route-type' }, trip.busType),
      el('span', { class: 'seats' + (low ? ' low' : '') },
        km
          ? `${availableSeats} ${availableSeats === 1 ? t('seat') : t('seats')} ${state.live ? t('available') : t('availableSample')}`
          : `${availableSeats} seat${availableSeats === 1 ? '' : 's'} ${state.live ? 'available' : 'available (sample)'}`)),
    el('div', { class: 'route-foot' },
      el('div', { class: 'price' }, money(trip.price), el('small', {}, km ? t('perSeat') : ' / seat')),
      el('a', { class: 'btn btn-primary' + (availableSeats < 1 ? ' disabled-link' : ''), href: availableSeats < 1 ? '#' : bookingUrl(trip), 'aria-disabled': availableSeats < 1 ? 'true' : 'false' }, availableSeats < 1 ? (km ? t('soldOut') : 'Sold out') : (km ? t('bookNow') : 'Book Now'))));
}

function renderFilters() {
  const box = $('#routeFilter');
  box.textContent = '';
  const km = getLanguage() === 'km';
  ['All', ...CITIES].forEach(city => box.append(el('button', {
    class: 'chip' + ((originFilter || 'All') === city ? ' on' : ''),
    type: 'button',
    'aria-pressed': String((originFilter || 'All') === city),
    onclick: () => {
      originFilter = city === 'All' ? '' : city;
      renderFilters();
      renderTrips();
    }
  }, city === 'All' ? (km ? t('allRoutes') : 'All routes') : localizeCity(city))));
}

function renderTrips() {
  const grid = $('#routeGrid');
  grid.removeAttribute('aria-busy');
  grid.removeAttribute('aria-label');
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
  const grid = $('#routeGrid');
  grid.setAttribute('aria-busy', 'true');
  grid.setAttribute('aria-label', getLanguage() === 'km' ? 'កំពុងផ្ទុកផ្លូវឡានក្រុង' : 'Loading bus routes');
  $('#routeSearchError').textContent = '';
  try {
    trips = await loadTrips(filters);
    if (getLanguage() === 'km') {
      $('#routeEmpty').textContent = filters.from && filters.to && filters.date
        ? `រកមិនឃើញឡានពី ${localizeCity(filters.from)} → ${localizeCity(filters.to)} នៅថ្ងៃទី ${filters.date} ទេ។ សូមសាកល្បងកាលបរិច្ឆេទផ្សេង។`
        : t('routeEmpty');
    } else {
      $('#routeEmpty').textContent = filters.from && filters.to && filters.date
        ? `No buses found for ${filters.from} → ${filters.to} on ${filters.date}. Try another date.`
        : 'No buses match your search. Try another date or route.';
    }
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
    date: $('#routeDate').value
  }, { updateUrl: true });
});

$('#loadMore').addEventListener('click', () => {
  visibleCount += 9;
  renderTrips();
});

document.addEventListener('languagechange', applyRouteLanguage);

await detectLive();
renderStatus();
await searchRoutes({
  from: fromSelect.value,
  to: toSelect.value,
  date: $('#routeDate').value
});
applyRouteLanguage();
