import { $, api, detectLive, el, fmtDate, fmtTime, money, sampleStore, state, toDate } from './shared.js';
import { mountLayout, syncAccountNavigation } from './layout.js';

export function createVisualTicket(booking) {
  return el('article', { class: 'visual-ticket ' + (booking.status === 'cancelled' ? 'cancelled' : '') },
    el('div', { class: 'visual-ticket-main' },
      el('div', { class: 'visual-ticket-brand' },
        el('strong', {}, 'BoSoNa'),
        el('span', { class: 'badge ' + booking.status }, booking.status === 'confirmed' ? 'Confirmed' : 'Cancelled')),
      el('div', { class: 'visual-ticket-route' },
        el('div', {}, el('small', {}, 'FROM'), el('strong', {}, booking.from)),
        el('span', { class: 'visual-ticket-arrow' }, '→'),
        el('div', {}, el('small', {}, 'TO'), el('strong', {}, booking.to))),
      el('dl', { class: 'visual-ticket-details' },
        el('div', {}, el('dt', {}, 'Passenger'), el('dd', {}, booking.name || state.user?.name || 'Passenger')),
        el('div', {}, el('dt', {}, 'Date'), el('dd', {}, fmtDate(booking.departAt))),
        el('div', {}, el('dt', {}, 'Departure'), el('dd', {}, fmtTime(booking.departAt))),
        el('div', {}, el('dt', {}, 'Bus'), el('dd', {}, booking.busType || 'Standard')),
        el('div', {}, el('dt', {}, 'Seat'), el('dd', {}, (booking.seats || []).join(', ') || '—')),
        el('div', {}, el('dt', {}, 'Total'), el('dd', {}, money(booking.totalPrice))))),
    el('div', { class: 'visual-ticket-code' },
      el('small', {}, 'BOOKING CODE'),
      el('strong', {}, booking.code),
      el('div', { class: 'ticket-barcode', 'aria-hidden': 'true' })));
}

export async function findBooking(code) {
  if (state.live) return api('/api/bookings/' + encodeURIComponent(code));
  const booking = sampleStore.get()[code];
  if (!booking) throw new Error('No booking found with that code.');
  return booking;
}

async function cancelBooking(code) {
  if (state.live) return api(`/api/bookings/${encodeURIComponent(code)}/cancel`, { method: 'POST' });
  const store = sampleStore.get();
  if (!store[code]) throw new Error('No booking found with that code.');
  store[code].status = 'cancelled';
  sampleStore.set(store);
}

export function createTicketCard(booking, onChanged = () => {}) {
  const card = el('div', { class: 'card ticket' });
  if (booking.sample) card.append(el('div', { class: 'sample-note' }, 'Sample data: demo ticket stored in this browser only.'));
  const canCancel = booking.status === 'confirmed' && toDate(booking.departAt) - Date.now() > 24 * 3600 * 1000;
  const message = el('small', {});
  const footer = el('div', { class: 'ticket-foot' }, message);
  if (booking.status === 'confirmed') {
    footer.append(el('button', {
      class: 'btn btn-secondary',
      type: 'button',
      disabled: !canCancel,
      onclick: async event => {
        if (!confirm('Cancel this booking? Your seats will be released.')) return;
        event.target.disabled = true;
        try {
          await cancelBooking(booking.code);
          await onChanged();
        } catch (error) {
          message.textContent = error.message;
          event.target.disabled = false;
        }
      }
    }, 'Cancel Booking'));
  }
  if (booking.status === 'confirmed' && !canCancel) message.textContent = 'Cancellation closes 24 hours before departure.';
  card.append(createVisualTicket(booking), footer);
  return card;
}

async function initTickets() {
  mountLayout();
  await syncAccountNavigation();
  await detectLive();
  const form = $('#lookupForm');
  const codeInput = $('#lookupCode');
  const initialCode = new URLSearchParams(location.search).get('code');
  if (initialCode) codeInput.value = initialCode;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const code = codeInput.value.trim().toUpperCase();
    const error = $('#lookupError');
    const result = $('#ticketResult');
    error.textContent = '';
    result.textContent = '';
    if (!/^BSN-[0-9A-F]{6}$/.test(code)) {
      error.textContent = 'Booking codes look like BSN-3F9A2C.';
      return;
    }
    try {
      result.append(createTicketCard(await findBooking(code), () => form.requestSubmit()));
    } catch (exception) {
      error.textContent = exception.message;
    }
  });
  if (initialCode) form.requestSubmit();
}

if (document.body.dataset.page === 'tickets') initTickets();
