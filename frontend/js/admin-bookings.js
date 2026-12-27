import {
  $, adminCity, adminDate, adminText, api, adminActionButton, adminRoutePair, el, fmtTime,
  initializeAdminPage, isAdminKhmer, money, runAdminAction, setAdminError, setAdminHeading
} from './admin-shared.js';

const results = $('#adminFeatureResults');

function statusKey(status) {
  return ['pending', 'confirmed', 'cancelled'].includes(status) ? status : 'unknown';
}

function statusBadge(status) {
  const key = statusKey(status);
  const labels = {
    pending: 'កំពុងរង់ចាំ',
    confirmed: 'បានបញ្ជាក់',
    cancelled: 'បានបោះបង់',
    unknown: 'មិនស្គាល់'
  };
  const label = isAdminKhmer() ? labels[key] : status ? `${status[0].toLocaleUpperCase()}${status.slice(1)}` : 'Unknown';
  return el('span', { class: `booking-status-badge booking-status-badge-${key}` }, label);
}

function bookingActions(booking) {
  const editButton = adminActionButton(adminText('Edit status', 'កែសម្រួលស្ថានភាព'), async () => {
    const status = prompt(adminText(
      'Status: pending, confirmed, or cancelled',
      'ស្ថានភាព៖ pending (កំពុងរង់ចាំ), confirmed (បានបញ្ជាក់), ឬ cancelled (បានបោះបង់)'
    ), booking.status);
    if (status === null) return;
    if (!['pending', 'confirmed', 'cancelled'].includes(status)) {
      setAdminError(adminText(
        'Status must be pending, confirmed, or cancelled.',
        'សូមប្រើស្ថានភាព pending, confirmed ឬ cancelled។'
      ));
      return;
    }
    await runAdminAction(() => api(`/api/admin/bookings/${booking.id}`, {
      method: 'PUT',
      body: JSON.stringify({ status })
    }), loadBookings);
  });
  editButton.classList.add('booking-action-edit');

  const deleteButton = adminActionButton(adminText('Delete', 'លុប'), async () => {
    if (!confirm(`${adminText('Delete booking', 'លុបការកក់')} ${booking.code}?`)) return;
    await runAdminAction(() => api(`/api/admin/bookings/${booking.id}`, { method: 'DELETE' }), loadBookings);
  });
  deleteButton.classList.add('booking-action-delete');

  return el('div', { class: 'admin-actions booking-actions' }, editButton, deleteButton);
}

function bookingHistoryItem(booking) {
  const key = statusKey(booking.status);
  return el('article', { class: `booking-history-item booking-history-${key}` },
    el('div', { class: 'booking-history-code' },
      el('span', {}, booking.code),
      statusBadge(booking.status)),
    el('div', { class: 'booking-history-route' }, adminRoutePair(adminCity(booking.origin), adminCity(booking.destination))),
    el('div', { class: 'booking-history-date' },
      el('span', {}, adminText('Travel date', 'កាលបរិច្ឆេទធ្វើដំណើរ')),
      el('strong', {}, `${adminDate(booking.departAt)} · ${fmtTime(booking.departAt)}`)),
    el('strong', { class: 'booking-history-price' }, money(booking.totalPrice)),
    bookingActions(booking));
}

function customerKey(booking) {
  const name = String(booking.passenger || '').trim().toLocaleLowerCase();
  const phone = String(booking.phone || '').trim().replace(/\s+/g, '');
  return `${phone}|${name}`;
}

function groupCustomers(bookings) {
  const customers = new Map();
  bookings.forEach(booking => {
    const key = customerKey(booking);
    if (!customers.has(key)) {
      customers.set(key, {
        name: booking.passenger,
        phone: booking.phone,
        bookings: []
      });
    }
    customers.get(key).bookings.push(booking);
  });

  return [...customers.values()]
    .map(customer => {
      customer.bookings.sort((a, b) => Date.parse(b.departAt) - Date.parse(a.departAt));
      customer.latestBooking = customer.bookings[0];
      customer.totalValue = customer.bookings.reduce((total, booking) => (
        booking.status === 'cancelled' ? total : total + Number(booking.totalPrice || 0)
      ), 0);
      return customer;
    })
    .sort((a, b) => Date.parse(b.latestBooking.departAt) - Date.parse(a.latestBooking.departAt));
}

function customerRows(customer, index) {
  const historyId = `booking-history-${index}`;
  const history = el('tr', { class: 'booking-history-row', id: historyId, hidden: true },
    el('td', { colspan: '7' },
      el('div', { class: 'booking-history-list' }, ...customer.bookings.map(bookingHistoryItem))));
  const historyButton = el('button', {
    class: 'booking-history-toggle',
    type: 'button',
    'aria-expanded': 'false',
    'aria-controls': historyId
  }, adminText('View history', 'មើលប្រវត្តិ'));
  historyButton.addEventListener('click', () => {
    const expanded = history.hidden;
    history.hidden = !expanded;
    historyButton.setAttribute('aria-expanded', String(expanded));
    historyButton.textContent = expanded
      ? adminText('Hide history', 'លាក់ប្រវត្តិ')
      : adminText('View history', 'មើលប្រវត្តិ');
  });

  const row = el('tr', { class: 'admin-record booking-customer-row' },
    el('td', { class: 'booking-customer-name' }, customer.name),
    el('td', { class: 'booking-customer-phone' }, customer.phone || '—'),
    el('td', { class: 'booking-customer-route' }, adminRoutePair(adminCity(customer.latestBooking.origin), adminCity(customer.latestBooking.destination))),
    el('td', { class: 'booking-customer-orders' }, String(customer.bookings.length)),
    el('td', { class: 'booking-customer-spent' }, money(customer.totalValue)),
    el('td', { class: 'booking-customer-last-order' }, adminDate(customer.latestBooking.departAt)),
    el('td', { class: 'booking-customer-history' }, historyButton));

  return [row, history];
}

async function loadBookings() {
  setAdminError('');
  results.replaceChildren();
  const bookings = await api('/api/admin/bookings');
  const customers = groupCustomers(bookings);
  const heading = el('div', { class: 'booking-records-heading' },
    el('div', {},
      el('h2', {}, adminText('Customers', 'អតិថិជន')),
      el('p', {}, adminText(
        'Booking activity grouped by passenger and phone number. Booking value excludes cancelled trips.',
        'សកម្មភាពការកក់ត្រូវបានដាក់ជាក្រុមតាមអ្នកដំណើរ និងលេខទូរស័ព្ទ។ តម្លៃការកក់មិនរាប់បញ្ចូលការធ្វើដំណើរដែលបានបោះបង់ទេ។'
      ))),
    el('span', { class: 'booking-record-count' }, `${customers.length} ${adminText(
      customers.length === 1 ? 'customer' : 'customers',
      'អតិថិជន'
    )}`));
  const table = el('table', { class: 'booking-customer-table' },
    el('thead', {},
      el('tr', {},
        el('th', { scope: 'col' }, adminText('Customer', 'អតិថិជន')),
        el('th', { scope: 'col' }, adminText('Phone', 'ទូរស័ព្ទ')),
        el('th', { scope: 'col' }, adminText('Last route', 'ផ្លូវចុងក្រោយ')),
        el('th', { scope: 'col' }, adminText('Orders', 'ការកក់')),
        el('th', { scope: 'col' }, adminText('Total spent', 'ចំណាយសរុប')),
        el('th', { scope: 'col' }, adminText('Last trip', 'ដំណើរចុងក្រោយ')),
        el('th', { scope: 'col' }, adminText('History', 'ប្រវត្តិ')))),
    el('tbody', {}, ...customers.flatMap(customerRows)));
  const content = customers.length
    ? el('div', { class: 'booking-table-wrap' }, table)
    : el('p', { class: 'booking-empty' }, adminText(
      'No bookings found. New reservations will appear here.',
      'រកមិនឃើញការកក់ទេ។ ការកក់ថ្មីនឹងបង្ហាញនៅទីនេះ។'
    ));

  results.append(el('section', { class: 'card booking-records' }, heading, content));
}

async function init() {
  if (!await initializeAdminPage()) return;
  const updateLanguage = () => {
    setAdminHeading('Booking Management', 'ការគ្រប់គ្រងការកក់',
      'Review booking details and manage booking status.',
      'ពិនិត្យព័ត៌មានការកក់ និងគ្រប់គ្រងស្ថានភាពការកក់');
    loadBookings().catch(error => setAdminError(error.message));
  };
  updateLanguage();
  document.addEventListener('languagechange', updateLanguage);
}

init();
