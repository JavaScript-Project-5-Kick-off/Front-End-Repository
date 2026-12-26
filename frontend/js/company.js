import { $, api, el, fmtDate, fmtTime, money } from './shared.js';
import { mountLayout, syncAccountNavigation } from './layout.js';

mountLayout();
const dashboard = $('#companyDashboard');

function showMessage(message) {
  dashboard.replaceChildren(el('div', { class: 'card page-panel' },
    el('p', {}, message),
    el('a', { class: 'btn btn-primary', href: 'account.html' }, 'Go to Account')));
}

function recordList(title, rows, emptyMessage) {
  return el('section', { class: 'card dashboard-panel' },
    el('h2', {}, title),
    rows.length ? el('div', { class: 'dashboard-list' }, ...rows) : el('p', { class: 'sub' }, emptyMessage));
}

async function loadDashboard() {
  dashboard.replaceChildren(el('p', { class: 'card page-panel' }, 'Loading company dashboard…'));
  try {
    const [buses, routes, schedules, bookings] = await Promise.all([
      api('/api/buses'),
      api('/api/routes'),
      api('/api/schedules'),
      api('/api/company/bookings')
    ]);

    const busRows = buses.map(bus => el('div', { class: 'admin-record' },
      el('p', {}, `${bus.name} (${bus.plateNumber}) · ${bus.busType} · ${bus.totalSeats} seats · ${bus.company}`)));
    const busName = el('input', { required: true, maxlength: 100, placeholder: 'Bus name' });
    const plate = el('input', { required: true, maxlength: 30, placeholder: 'Plate number' });
    const seats = el('input', { type: 'number', min: '10', max: '60', value: '32', required: true });
    const busError = el('p', { class: 'err', role: 'alert' });
    const busForm = el('form', { class: 'form-grid' },
      el('h3', {}, 'Add a Bus'),
      el('label', {}, 'Bus name'), busName,
      el('label', {}, 'Plate number'), plate,
      el('label', {}, 'Total seats'), seats,
      busError,
      el('button', { class: 'btn btn-primary', type: 'submit' }, 'Add Bus'));
    busForm.addEventListener('submit', async event => {
      event.preventDefault();
      busError.textContent = '';
      try {
        await api('/api/buses', {
          method: 'POST',
          body: JSON.stringify({ name: busName.value.trim(), plateNumber: plate.value.trim(), busType: 'Standard', totalSeats: Number(seats.value) })
        });
        await loadDashboard();
      } catch (error) {
        busError.textContent = error.message;
      }
    });

    const companyBuses = buses.filter(bus => bus.id != null);
    const scheduleError = el('p', { class: 'err', role: 'alert' });
    let scheduleForm;
    if (routes.length && companyBuses.length) {
      const busSelect = el('select', {}, ...companyBuses.map(bus => el('option', { value: bus.id }, bus.name)));
      const routeSelect = el('select', {}, ...routes.map(route => el('option', { value: route.id }, `${route.origin} → ${route.destination}`)));
      const departure = el('input', { type: 'datetime-local', required: true });
      const price = el('input', { type: 'number', min: '1', step: '0.01', value: '12', required: true });
      scheduleForm = el('form', { class: 'form-grid' },
        el('h3', {}, 'Add Schedule'),
        el('label', {}, 'Bus'), busSelect,
        el('label', {}, 'Route'), routeSelect,
        el('label', {}, 'Departure'), departure,
        el('label', {}, 'Price'), price,
        scheduleError,
        el('button', { class: 'btn btn-primary', type: 'submit' }, 'Add Schedule'));
      scheduleForm.addEventListener('submit', async event => {
        event.preventDefault();
        scheduleError.textContent = '';
        try {
          await api('/api/schedules', {
            method: 'POST',
            body: JSON.stringify({
              busId: Number(busSelect.value),
              routeId: Number(routeSelect.value),
              departAt: departure.value.replace('T', ' '),
              price: Number(price.value)
            })
          });
          await loadDashboard();
        } catch (error) {
          scheduleError.textContent = error.message;
        }
      });
    } else {
      scheduleForm = el('p', { class: 'sub' }, routes.length ? 'Add a bus before creating a schedule.' : 'No routes are available yet.');
    }

    const upcoming = schedules
      .filter(schedule => companyBuses.some(bus => bus.name === schedule.busName))
      .map(schedule => el('div', { class: 'admin-record' },
        el('p', {}, `${schedule.origin} → ${schedule.destination} · ${fmtDate(schedule.departAt)} · ${fmtTime(schedule.departAt)} · ${money(schedule.price)}`)));
    const bookingRows = bookings.map(booking => el('div', { class: 'admin-record' },
      el('p', {}, `${booking.code} · ${booking.passenger} · ${booking.origin} → ${booking.destination} · ${booking.status}`)));

    dashboard.replaceChildren(
      el('div', { class: 'dashboard-intro' }, el('h2', {}, 'Bus Company Tools'), el('p', {}, 'Manage buses and schedules through the BoSoNa booking system.')),
      el('div', { class: 'dashboard-grid' },
        el('section', { class: 'card dashboard-panel' }, el('h2', {}, 'My Platform Buses'), busRows.length ? el('div', { class: 'dashboard-list' }, ...busRows) : el('p', { class: 'sub' }, 'No buses added yet.'), busForm),
        el('section', { class: 'card dashboard-panel' }, scheduleForm),
        recordList('Upcoming Schedules', upcoming, 'No upcoming schedules for your buses.'),
        recordList('Company Bookings', bookingRows, 'No bookings yet.'))
    );
  } catch (error) {
    showMessage(error.message);
  }
}

async function init() {
  const user = await syncAccountNavigation();
  if (!user || user.role !== 'company') {
    showMessage(user ? 'This page is available to bus company accounts.' : 'Log in with a bus company account to view this dashboard.');
    return;
  }
  await loadDashboard();
}

init();
