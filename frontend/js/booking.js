import { $, api, assetHref, detectLive, el, fmtDate, fmtTime, loadTrips, money, sampleBook, sampleTaken, state } from './shared.js';
import { mountLayout, syncAccountNavigation } from './layout.js';
import { createVisualTicket } from './tickets.js';

const PAYMENT_DELAY_MS = 2000;
const REDUCED_MOTION_PAYMENT_DELAY_MS = 500;
const PAYMENT_SUCCESS_MS = 800;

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
        else chosen.add(seat);
        hint.textContent = '';
        update();
      }
    }, seat));
  }

  continueButton.addEventListener('click', () => renderPassengerForm([...chosen].sort((a, b) => a - b)));
  content.replaceChildren(
    tripHeader(),
    el('section', { id: 'seatSelection', class: 'card page-panel' },
      el('h2', {}, 'Choose your seats'),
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

function scrollToSeatSelectionOnOpen() {
  if (location.hash || window.scrollY > 0) return;
  requestAnimationFrame(() => {
    if (location.hash || window.scrollY > 0) return;
    const selection = $('#seatSelection');
    if (!selection) return;
    selection.scrollIntoView({
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'start'
    });
  });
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
      renderPayment(result, passenger);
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

function renderPayment(result, passenger) {
  const methods = ['ABA', 'ACLEDA', 'Wing', 'Cash at the bus station'];
  const simulatePaymentText = 'Simulate payment and show ticket';
  const info = el('p', {
    class: 'payment-info',
    role: 'status'
  }, 'Choose ABA, ACLEDA, or Wing to view a demo QR. It is not connected to a bank and cannot accept payment.');
  const paymentDetails = el('div', { class: 'payment-details' });
  const progress = el('div', {
    class: 'payment-progress',
    role: 'status',
    'aria-live': 'polite',
    hidden: true
  });
  const completeButton = el('button', {
    class: 'btn btn-primary',
    type: 'button',
    disabled: true
  }, simulatePaymentText);
  let isProcessing = false;
  let ticketShown = false;

  const buttons = methods.map(method => el('button', {
    class: 'btn btn-secondary payment-method',
    type: 'button',
    'aria-pressed': 'false',
    onclick: event => {
      buttons.forEach(button => {
        button.classList.remove('btn-primary');
        button.classList.add('btn-secondary');
        button.setAttribute('aria-pressed', 'false');
      });
      event.currentTarget.classList.remove('btn-secondary');
      event.currentTarget.classList.add('btn-primary');
      event.currentTarget.setAttribute('aria-pressed', 'true');
      if (method === 'Cash at the bus station') {
        info.textContent = 'Cash cannot be collected by this demo. You can simulate the payment to preview your ticket.';
        paymentDetails.replaceChildren();
      } else {
        info.textContent = `${method} is showing a demo QR only. It cannot process or confirm a payment.`;
        paymentDetails.replaceChildren(
          el('img', {
            class: 'demo-payment-qr',
            src: assetHref('img/demo-payment-qr.svg'),
            width: 180,
            height: 180,
            alt: 'Demo QR code. Scanning it displays a not-a-payment message.'
          }),
          el('p', {}, 'Demo QR only — scanning shows “BOSONA DEMO ONLY - NOT A PAYMENT.” It is not a bank payment code.')
        );
      }
      completeButton.disabled = false;
    }
  }, method));

  const resetProcessing = () => {
    if (!isProcessing || ticketShown) return;
    isProcessing = false;
    progress.hidden = true;
    progress.className = 'payment-progress';
    progress.replaceChildren();
    completeButton.textContent = simulatePaymentText;
    completeButton.disabled = !buttons.some(button => button.getAttribute('aria-pressed') === 'true');
    buttons.forEach(button => {
      button.disabled = false;
    });
  };
  const resetOnPageShow = event => {
    if (event.persisted) resetProcessing();
  };
  window.addEventListener('pageshow', resetOnPageShow);

  completeButton.addEventListener('click', async () => {
    if (isProcessing || ticketShown) return;
    isProcessing = true;
    buttons.forEach(button => {
      button.disabled = true;
    });
    completeButton.disabled = true;
    const isKhmer = document.documentElement.lang === 'km';
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    progress.className = 'payment-progress is-processing';
    progress.replaceChildren(
      el('span', { class: 'payment-spinner', 'aria-hidden': 'true' }),
      el('span', {}, isKhmer ? 'កំពុងដំណើរការការទូទាត់របស់អ្នក...' : 'Processing your payment...')
    );
    progress.hidden = false;
    completeButton.textContent = isKhmer ? 'កំពុងដំណើរការ...' : 'Processing...';

    if (!await waitForPaymentDelay(reducedMotion ? REDUCED_MOTION_PAYMENT_DELAY_MS : PAYMENT_DELAY_MS)) return;

    progress.className = 'payment-progress is-success';
    progress.replaceChildren(
      el('span', { class: 'payment-success-check', 'aria-hidden': 'true' }, '✓'),
      el('span', {}, isKhmer ? 'ការទូទាត់បានជោគជ័យ' : 'Payment successful')
    );
    if (!await waitForPaymentDelay(PAYMENT_SUCCESS_MS)) return;

    if (!isProcessing || ticketShown) return;
    ticketShown = true;
    isProcessing = false;
    window.removeEventListener('pageshow', resetOnPageShow);
    renderConfirmation(result, passenger);
  });

  content.replaceChildren(
    tripHeader(),
    el('section', { class: 'card page-panel payment-panel' },
      el('h2', {}, 'Complete payment to view your ticket'),
      el('p', {}, `Seat${result.seats.length > 1 ? 's' : ''} ${result.seats.join(', ')} · Total ${money(result.totalPrice)}`),
      el('div', { class: 'payment-methods' }, ...buttons),
      info,
      paymentDetails,
      progress,
      el('div', { class: 'actions' }, completeButton))
  );
}

function waitForPaymentDelay(delayMs) {
  return new Promise(resolve => {
    let timeoutId;
    const finish = completed => {
      window.removeEventListener('pagehide', handlePageHide);
      clearTimeout(timeoutId);
      resolve(completed);
    };
    const handlePageHide = () => finish(false);
    timeoutId = window.setTimeout(() => finish(true), delayMs);
    window.addEventListener('pagehide', handlePageHide, { once: true });
  });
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
    el('section', { class: 'card page-panel done payment-ticket-enter' },
      el('div', { class: 'check' }, '✓'),
      el('h2', {}, 'Demo payment complete'),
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
    date: query.get('date') || ''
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
    scrollToSeatSelectionOnOpen();
  } catch (error) {
    showError(error.message);
  }
}

init();
