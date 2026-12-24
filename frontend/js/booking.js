import { $, api, detectLive, el, fmtDate, fmtTime, loadTrips, money, sampleBook, sampleTaken, state } from './shared.js';
import { mountLayout, syncAccountNavigation } from './layout.js';
import { createVisualTicket } from './tickets.js';

mountLayout();
syncAccountNavigation();
const query = new URLSearchParams(location.search);
const tripId = query.get('trip');
const passengerCount = Math.min(6, Math.max(1, Number(query.get('pax')) || 1));
const content = $('#bookingContent');
let trip;
let taken;

function showError(message) {
  $('#bookingError').textContent = message;
  content.replaceChildren(el('div', { class: 'card page-panel' },
    el('p', {}, message),
    el('a', { class: 'btn btn-primary', href: 'routes.html' }, 'Browse routes')));
}

function tripHeader() {
  return el('div', { class: 'card trip-summary' },
    el('div', {},
      el('span', { class: 'kicker' }, fmtDate(trip.departAt)),
      el('h2', {}, trip.from, ' → ', trip.to),
      el('p', {}, `${fmtTime(trip.departAt)} – ${fmtTime(trip.arriveAt)} · ${trip.busType}`)),
    el('strong', { class: 'price' }, money(trip.price), el('small', {}, ' / seat')));
}

function renderSeats() {
  const chosen = new Set();
  const grid = el('div', { class: 'seat-grid' });
  const total = el('strong', {}, money(0));
  const hint = el('p', { class: 'err', role: 'alert' });
  const continueButton = el('button', { class: 'btn btn-primary', type: 'button', disabled: true }, 'Continue to passenger details');
  const update = () => {
    total.textContent = money(trip.price * chosen.size);
    continueButton.disabled = chosen.size === 0;
    grid.querySelectorAll('.seat').forEach(button => button.classList.toggle('sel', chosen.has(Number(button.dataset.n))));
  };

  for (let seat = 1; seat <= trip.totalSeats; seat++) {
    if ((seat - 1) % 4 === 2) grid.append(el('span', { class: 'aisle' }));
    grid.append(el('button', {
      class: 'seat',
      type: 'button',
      'data-n': seat,
      disabled: taken.has(seat),
      'aria-label': `Seat ${seat}${taken.has(seat) ? ' (taken)' : ''}`,
      onclick: () => {
        if (chosen.has(seat)) chosen.delete(seat);
        else if (chosen.size < passengerCount) chosen.add(seat);
        else {
          hint.textContent = `You can choose up to ${passengerCount} seat${passengerCount > 1 ? 's' : ''}.`;
          return;
        }
        hint.textContent = '';
        update();
      }
    }, seat));
  }

  continueButton.addEventListener('click', () => renderPassengerForm([...chosen].sort((a, b) => a - b)));
  content.replaceChildren(
    tripHeader(),
    el('section', { class: 'card page-panel' },
      el('h2', {}, `Choose your seat${passengerCount > 1 ? 's' : ''}`),
      el('div', { class: 'legend' },
        el('span', {}, el('i', { style: 'background:#dcefe5' }), 'Free'),
        el('span', {}, el('i', { style: 'background:var(--green)' }), 'Yours'),
        el('span', {}, el('i', { style: 'background:#d8d2c3' }), 'Taken')),
      el('div', { class: 'bus' }, el('div', { class: 'driver' }, 'Front · Driver'), grid),
      hint,
      el('div', { class: 'summary' }, el('div', {}, 'Total: ', total), continueButton))
  );
  update();
}

function renderPassengerForm(seats) {
  const name = el('input', { id: 'passengerName', required: true, maxlength: 100, autocomplete: 'name' });
  const phone = el('input', { id: 'passengerPhone', type: 'tel', required: true, maxlength: 20, autocomplete: 'tel', placeholder: '012 345 678' });
  const email = el('input', { id: 'passengerEmail', type: 'email', maxlength: 120, autocomplete: 'email' });
  const error = el('p', { class: 'err', role: 'alert' });
  const submit = el('button', { class: 'btn btn-primary', type: 'submit' }, 'Confirm Booking');
  const form = el('form', { class: 'form-grid passenger-form' },
    el('h2', {}, 'Passenger information'),
    el('p', {}, `Seat${seats.length > 1 ? 's' : ''} ${seats.join(', ')} · ${money(trip.price * seats.length)}`),
    el('label', { for: 'passengerName' }, 'Full name'), name,
    el('label', { for: 'passengerPhone' }, 'Phone number'), phone,
    el('label', { for: 'passengerEmail' }, 'Email (optional)'), email,
    error,
    el('div', { class: 'actions' },
      el('button', { class: 'btn btn-secondary', type: 'button', onclick: renderSeats }, 'Back to seats'),
      submit));
  form.addEventListener('submit', async event => {
    event.preventDefault();
    error.textContent = '';
    submit.disabled = true;
    const passenger = {
      tripId: trip.id,
      seats,
      name: name.value.trim(),
      phone: phone.value.trim(),
      email: email.value.trim()
    };
    try {
      const result = state.live
        ? await api('/api/bookings', { method: 'POST', body: JSON.stringify(passenger) })
        : sampleBook(trip, passenger);
      renderConfirmation(result, passenger);
    } catch (exception) {
      error.textContent = exception.message;
      submit.disabled = false;
      if (exception.status === 409) {
        setTimeout(async () => {
          try {
            taken = state.live ? new Set((await api(`/api/trips/${trip.id}/seats`)).taken) : sampleTaken(trip);
            renderSeats();
          } catch (refreshError) {
            showError(refreshError.message);
          }
        }, 1200);
      }
    }
  });
  content.replaceChildren(tripHeader(), el('section', { class: 'card page-panel' }, form));
  name.focus();
}

function renderConfirmation(result, passenger) {
  const booking = {
    code: result.code,
    status: 'confirmed',
    name: passenger.name,
    from: trip.from,
    to: trip.to,
    departAt: trip.departAt,
    arriveAt: trip.arriveAt,
    busType: trip.busType,
    seats: result.seats,
    totalPrice: result.totalPrice
  };
  content.replaceChildren(
    el('section', { class: 'card page-panel done' },
      el('div', { class: 'check' }, '✓'),
      el('h2', {}, 'Booking confirmed!'),
      el('p', { class: 'sub' }, 'Your visual e-ticket is ready below. No download is required.'),
      createVisualTicket(booking),
      state.live ? '' : el('p', { class: 'sub' }, el('span', { class: 'pill pill-sample' }, 'Sample data'), ' Demo booking stored only in your browser.'),
      el('div', { class: 'actions', style: 'justify-content:center' },
        el('a', { class: 'btn btn-secondary', href: 'routes.html' }, 'Browse more routes')))
  );
}

async function init() {
  if (!tripId) {
    showError('Choose a bus from the routes page to start booking.');
    return;
  }
  await detectLive();
  const filters = {
    from: query.get('from') || '',
    to: query.get('to') || '',
    date: query.get('date') || '',
    pax: String(passengerCount)
  };
  try {
    const trips = await loadTrips(filters);
    trip = trips.find(item => String(item.id) === tripId);
    if (!trip) {
      showError('This trip is no longer available. Please search for another schedule.');
      return;
    }
    taken = state.live ? new Set((await api(`/api/trips/${trip.id}/seats`)).taken) : sampleTaken(trip);
    renderSeats();
  } catch (error) {
    showError(error.message);
  }
}

init();
