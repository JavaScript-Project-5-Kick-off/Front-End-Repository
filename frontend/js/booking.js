import { $, api, detectLive, el, fmtDate, fmtTime, loadTrips, money, sampleBook, sampleTaken, state } from './shared.js';
import { mountLayout, syncAccountNavigation } from './layout.js';
import { createVisualTicket } from './tickets.js';

mountLayout();
syncAccountNavigation();
const query = new URLSearchParams(location.search);
const tripId = query.get('trip');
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
        else if (chosen.size === 0) chosen.add(seat);
        else {
          hint.textContent = 'You can choose one seat at a time.';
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
      el('h2', {}, 'Choose your seat'),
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

function renderPassengerForm(seats, passenger = {}) {
  const name = el('input', { id: 'passengerName', required: true, maxlength: 100, autocomplete: 'name', value: passenger.name || '' });
  const phone = el('input', { id: 'passengerPhone', type: 'tel', required: true, maxlength: 20, autocomplete: 'tel', placeholder: '012 345 678', value: passenger.phone || '' });
  const email = el('input', { id: 'passengerEmail', type: 'email', maxlength: 120, autocomplete: 'email', value: passenger.email || '' });
  const submit = el('button', { class: 'btn btn-primary', type: 'submit' }, 'Continue to payment');
  const form = el('form', { class: 'form-grid passenger-form' },
    el('h2', {}, 'Passenger information'),
    el('p', {}, `Seat${seats.length > 1 ? 's' : ''} ${seats.join(', ')} · ${money(trip.price * seats.length)}`),
    el('label', { for: 'passengerName' }, 'Full name'), name,
    el('label', { for: 'passengerPhone' }, 'Phone number'), phone,
    el('label', { for: 'passengerEmail' }, 'Email (optional)'), email,
    el('div', { class: 'actions' },
      el('button', { class: 'btn btn-secondary', type: 'button', onclick: renderSeats }, 'Back to seats'),
      submit));
  form.addEventListener('submit', event => {
    event.preventDefault();
    renderPayment({
      tripId: trip.id,
      seats,
      name: name.value.trim(),
      phone: phone.value.trim(),
      email: email.value.trim()
    });
  });
  content.replaceChildren(tripHeader(), el('section', { class: 'card page-panel' }, form));
  name.focus();
}

function renderPayment(passenger) {
  const methods = ['ABA', 'ACLEDA', 'Wing', 'Cash at the bus station'];
  let selectedMethod = 'ACLEDA';
  const methodButtons = [];
  const instructions = el('p', { class: 'payment-instructions', 'aria-live': 'polite' });
  const qrPanel = el('div', { class: 'payment-qr', role: 'img', 'aria-label': 'Decorative demo QR code; it cannot process payment' }, createDemoQr());
  const demoNote = el('p', { class: 'payment-demo-note' });
  const error = el('p', { class: 'err', role: 'alert' });
  const payButton = el('button', { class: 'btn btn-primary', type: 'button' }, 'Simulate payment and show ticket');

  function updateMethod() {
    methodButtons.forEach(button => {
      const selected = button.dataset.method === selectedMethod;
      button.classList.toggle('selected', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
    const cash = selectedMethod === 'Cash at the bus station';
    instructions.textContent = cash
      ? 'Cash at the bus station is a demo option only. No cash is collected or payment confirmed.'
      : `${selectedMethod} is showing a demo QR only. It cannot process or confirm a payment.`;
    qrPanel.hidden = cash;
    demoNote.textContent = cash
      ? 'This is a payment demo only. No cash is collected or payment confirmed.'
      : 'Demo QR only — it is decorative, cannot be scanned to pay, and is not a bank payment code.';
  }

  methods.forEach(method => methodButtons.push(el('button', {
    class: 'payment-method',
    type: 'button',
    'data-method': method,
    'aria-pressed': 'false',
    onclick: () => {
      selectedMethod = method;
      updateMethod();
    }
  }, method)));

  payButton.addEventListener('click', async () => {
    error.textContent = '';
    payButton.disabled = true;
    try {
      const result = sampleBook(trip, passenger);
      renderConfirmation(result, passenger, selectedMethod);
    } catch (exception) {
      error.textContent = exception.message;
      payButton.disabled = false;
      if (exception.status === 409) {
        setTimeout(async () => {
          try {
            taken = await loadTakenSeats();
            renderSeats();
          } catch (refreshError) {
            showError(refreshError.message);
          }
        }, 1200);
      }
    }
  });

  updateMethod();
  content.replaceChildren(
    tripHeader(),
    el('section', { class: 'card page-panel payment-panel' },
      el('h2', {}, 'Complete payment to view your ticket'),
      el('p', { class: 'payment-total' }, `Seat ${passenger.seats.join(', ')} · Total ${money(trip.price * passenger.seats.length)}`),
      el('div', { class: 'payment-methods', role: 'group', 'aria-label': 'Choose a payment method' }, ...methodButtons),
      instructions,
      qrPanel,
      demoNote,
      error,
      el('div', { class: 'actions payment-actions' },
        el('button', { class: 'btn btn-secondary', type: 'button', onclick: () => renderPassengerForm(passenger.seats, passenger) }, 'Back'),
        payButton))
  );
}

function createDemoQr() {
  const namespace = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(namespace, 'svg');
  svg.setAttribute('viewBox', '0 0 25 25');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('shape-rendering', 'crispEdges');

  const addModule = (x, y) => {
    const module = document.createElementNS(namespace, 'rect');
    module.setAttribute('x', String(x));
    module.setAttribute('y', String(y));
    module.setAttribute('width', '1');
    module.setAttribute('height', '1');
    module.setAttribute('fill', '#111');
    svg.append(module);
  };

  const finderZones = [[0, 0], [18, 0], [0, 18]];
  for (let y = 0; y < 25; y++) {
    for (let x = 0; x < 25; x++) {
      const inFinderZone = finderZones.some(([left, top]) => x >= left && x < left + 7 && y >= top && y < top + 7);
      if (!inFinderZone && (x * 17 + y * 31 + x * y * 7) % 11 < 5) addModule(x, y);
    }
  }

  finderZones.forEach(([left, top]) => {
    for (let y = 0; y < 7; y++) {
      for (let x = 0; x < 7; x++) {
        if (x === 0 || x === 6 || y === 0 || y === 6 || (x >= 2 && x <= 4 && y >= 2 && y <= 4)) {
          addModule(left + x, top + y);
        }
      }
    }
  });
  return svg;
}

function renderConfirmation(result, passenger, paymentMethod) {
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
      el('h2', {}, 'Demo ticket ready'),
      el('p', { class: 'sub' }, 'Your visual e-ticket is ready below. No download is required.'),
      el('p', { class: 'payment-demo-note' }, `Demo payment through ${paymentMethod} was simulated. No real payment or reservation was processed.`),
      createVisualTicket(booking),
      el('p', { class: 'sub' }, el('span', { class: 'pill pill-sample' }, 'Demo only'), ' This ticket is stored only in your browser and is not a valid reservation.'),
      el('div', { class: 'actions', style: 'justify-content:center' },
        el('a', { class: 'btn btn-secondary', href: 'routes.html' }, 'Browse more routes')))
  );
}

async function loadTakenSeats() {
  const seats = state.live ? (await api(`/api/trips/${trip.id}/seats`)).taken : [];
  return new Set([...seats, ...sampleTaken(trip)]);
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
    date: query.get('date') || ''
  };
  try {
    const trips = await loadTrips(filters);
    trip = trips.find(item => String(item.id) === tripId);
    if (!trip) {
      showError('This trip is no longer available. Please search for another schedule.');
      return;
    }
    taken = await loadTakenSeats();
    renderSeats();
  } catch (error) {
    showError(error.message);
  }
}

init();
