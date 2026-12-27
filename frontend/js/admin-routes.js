import {
  $, api, adminActionButton, adminRoutePair, adminTableSection, el, fmtDate, fmtTime, initializeAdminPage,
  money, runAdminAction, setAdminError
} from './admin-shared.js';

const results = $('#adminFeatureResults');
const isKhmer = () => document.body.dataset.language === 'km';
const khmerCities = {
  'Phnom Penh': 'ភ្នំពេញ',
  'Siem Reap': 'សៀមរាប',
  'Battambang': 'បាត់ដំបង',
  'Sihanoukville': 'ព្រះសីហនុ',
  'Kampot': 'កំពត',
  'Kampong Cham': 'កំពង់ចាម'
};
const text = (english, khmer) => isKhmer() ? khmer : english;
const city = name => isKhmer() ? (khmerCities[name] || name) : name;
const schedulePageTranslation = {
  feature: 'មុខងារអ្នកគ្រប់គ្រង',
  pageTitle: 'ផ្លូវ និងកាលវិភាគ',
  pageDescription: 'ពិនិត្យរយៈពេលផ្លូវ និងម៉ោងចេញដំណើរដែលបានកំណត់',
  toolbarEyebrow: 'ការគ្រប់គ្រងកាលវិភាគ',
  departures: 'ម៉ោងចេញដំណើរ',
  addSchedule: 'បន្ថែមកាលវិភាគ',
  newDeparture: 'ការចេញដំណើរថ្មី',
  route: 'ផ្លូវ',
  chooseRoute: 'ជ្រើសរើសផ្លូវ',
  bus: 'ឡានក្រុង',
  chooseBus: 'ជ្រើសរើសឡានក្រុង',
  departure: 'ការចេញដំណើរ',
  date: 'កាលបរិច្ឆេទ',
  time: 'ម៉ោង',
  ticketPrice: 'តម្លៃសំបុត្រ',
  cancel: 'បោះបង់',
  createSchedule: 'បង្កើតកាលវិភាគ',
  creating: 'កំពុងបង្កើត…',
  routes: 'ផ្លូវ',
  schedules: 'កាលវិភាគ',
  duration: 'រយៈពេល',
  actions: 'សកម្មភាព',
  companyBus: 'ក្រុមហ៊ុន / ឡាន',
  departureColumn: 'ការចេញដំណើរ',
  fare: 'តម្លៃ',
  noRoutes: 'រកមិនឃើញផ្លូវទេ។',
  noSchedules: 'រកមិនឃើញកាលវិភាគទេ។',
  editLabel: 'កែសម្រួល',
  deleteLabel: 'លុប',
  min: 'នាទី',
  durationError: 'រយៈពេលផ្លូវត្រូវតែយ៉ាងតិច ៣០ នាទី។',
  priceError: 'តម្លៃសំបុត្រត្រូវតែយ៉ាងតិច $1។',
  editDuration: 'កែសម្រួលរយៈពេលផ្លូវជានាទី',
  editDeparture: 'កែសម្រួលម៉ោងចេញដំណើរ (YYYY-MM-DD HH:mm)',
  deleteRoute: 'លុបផ្លូវ',
  deleteSchedule: 'លុបកាលវិភាគនេះ?',
  close: 'បិទ'
};

function localizedActionButton(button, label) {
  const key = label === 'Edit' ? 'editLabel' : 'deleteLabel';
  button.textContent = text(label, schedulePageTranslation[key]);
  return button;
}

function applyPageLanguage() {
  document.title = isKhmer() ? 'ផ្លូវ និងកាលវិភាគ | អ្នកគ្រប់គ្រង BoSoNa' : 'Routes & Schedules | BoSoNa Admin';
  const heading = document.querySelector('.admin-page-heading');
  if (!heading) return;
  const kicker = heading.querySelector('.kicker');
  const title = heading.querySelector('h1');
  const description = heading.querySelector('p');
  if (kicker) kicker.textContent = text('Admin feature', schedulePageTranslation.feature);
  if (title) title.textContent = text('Routes & Schedules', schedulePageTranslation.pageTitle);
  if (description) description.textContent = text('Review route durations and scheduled departures.', schedulePageTranslation.pageDescription);
}

async function loadRoutesAndSchedules() {
  setAdminError('');
  document.querySelectorAll('.schedule-modal-backdrop').forEach(modal => modal.remove());
  document.body.classList.remove('schedule-modal-open');
  results.replaceChildren();
  const [routes, schedules, buses] = await Promise.all([
    api('/api/routes'),
    api('/api/schedules'),
    api('/api/buses')
  ]);

  const routeId = el('select', { required: true },
    el('option', { value: '' }, text('Choose a route', schedulePageTranslation.chooseRoute)),
    ...routes.map(route => el('option', { value: route.id }, `${city(route.origin)} → ${city(route.destination)}`)));
  const busId = el('select', { required: true },
    el('option', { value: '' }, text('Choose a bus', schedulePageTranslation.chooseBus)),
    ...buses.map(bus => el('option', { value: bus.id }, `${bus.name} · ${bus.company}`)));
  const departDate = el('input', { type: 'date', required: true });
  const departTime = el('input', { type: 'time', required: true });
  const price = el('input', {
    type: 'number', min: 1, step: '0.01', required: true,
    placeholder: text('Ticket price', schedulePageTranslation.ticketPrice)
  });
  const formError = el('p', { class: 'err', role: 'alert' });
  routeId.id = 'scheduleRoute';
  busId.id = 'scheduleBus';
  departDate.id = 'scheduleDepartureDate';
  departTime.id = 'scheduleDepartureTime';
  price.id = 'schedulePrice';

  const closeButton = el('button', {
    class: 'schedule-modal-close', type: 'button',
    'aria-label': text('Close', schedulePageTranslation.close)
  }, '×');
  const cancelButton = el('button', { class: 'btn btn-secondary schedule-modal-cancel', type: 'button' },
    text('Cancel', schedulePageTranslation.cancel));
  const submitButton = el('button', { class: 'btn btn-primary schedule-modal-submit', type: 'submit' },
    text('Create Schedule', schedulePageTranslation.createSchedule));
  const modalTitle = el('h2', { id: 'scheduleModalTitle' },
    text('Add a Schedule', schedulePageTranslation.addSchedule));
  const form = el('form', { class: 'schedule-modal-form' },
    el('div', { class: 'schedule-modal-header' },
      el('div', {},
        el('span', { class: 'schedule-modal-kicker' },
          text('New departure', schedulePageTranslation.newDeparture)),
        modalTitle),
      closeButton),
    el('div', { class: 'schedule-modal-body' },
      el('div', { class: 'schedule-form-grid' },
        el('div', { class: 'schedule-form-field schedule-form-field-wide' },
          el('label', { for: 'scheduleRoute' }, text('Route', schedulePageTranslation.route)), routeId),
        el('div', { class: 'schedule-form-field schedule-form-field-wide' },
          el('label', { for: 'scheduleBus' }, text('Bus', schedulePageTranslation.bus)), busId),
        el('div', { class: 'schedule-form-field schedule-form-field-wide' },
          el('span', { class: 'schedule-field-label' }, text('Departure', schedulePageTranslation.departure)),
          el('div', { class: 'schedule-datetime-fields' },
            el('div', { class: 'schedule-datetime-control' },
              el('span', { class: 'schedule-datetime-icon', 'aria-hidden': 'true' }, '▦'),
              el('div', {},
                el('label', { for: 'scheduleDepartureDate' }, text('Date', schedulePageTranslation.date)),
                departDate)),
            el('div', { class: 'schedule-datetime-control' },
              el('span', { class: 'schedule-datetime-icon', 'aria-hidden': 'true' }, '◷'),
              el('div', {},
                el('label', { for: 'scheduleDepartureTime' }, text('Time', schedulePageTranslation.time)),
                departTime)))),
        el('div', { class: 'schedule-form-field' },
          el('label', { for: 'schedulePrice' }, text('Ticket price', schedulePageTranslation.ticketPrice)),
          el('div', { class: 'schedule-price-input' }, el('span', {}, '$'), price))),
      formError),
    el('div', { class: 'schedule-modal-footer' }, cancelButton, submitButton));
  const backdrop = el('div', { class: 'schedule-modal-backdrop', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'scheduleModalTitle' },
    el('div', { class: 'schedule-modal' }, form));
  const closeModal = () => {
    backdrop.classList.remove('open');
    document.body.classList.remove('schedule-modal-open');
  };
  const openModal = () => {
    if (!backdrop.isConnected) document.body.append(backdrop);
    requestAnimationFrame(() => backdrop.classList.add('open'));
    document.body.classList.add('schedule-modal-open');
    setTimeout(() => routeId.focus(), 50);
  };
  closeButton.addEventListener('click', closeModal);
  cancelButton.addEventListener('click', closeModal);
  backdrop.addEventListener('click', event => {
    if (event.target === backdrop) closeModal();
  });
  backdrop.addEventListener('keydown', event => {
    if (event.key === 'Escape' && backdrop.classList.contains('open')) closeModal();
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    formError.textContent = '';
    submitButton.disabled = true;
    submitButton.textContent = text('Creating…', schedulePageTranslation.creating);
    try {
      await api('/api/schedules', {
        method: 'POST',
        body: JSON.stringify({
          routeId: Number(routeId.value),
          busId: Number(busId.value),
          departAt: `${departDate.value} ${departTime.value}`,
          price: Number(price.value)
        })
      });
      closeModal();
      setAdminError('');
      await loadRoutesAndSchedules();
    } catch (error) {
      formError.textContent = error.message;
      submitButton.disabled = false;
      submitButton.textContent = text('Create Schedule', schedulePageTranslation.createSchedule);
    }
  });

  const routeRows = routes.map(route => {
    const editButton = adminActionButton('Edit', async () => {
      const durationMinutes = prompt(text('Edit route duration in minutes', schedulePageTranslation.editDuration), String(route.durationMinutes));
      if (durationMinutes === null) return;
      const value = Number(durationMinutes);
      if (!Number.isFinite(value) || value < 30) {
        setAdminError(text('Route duration must be at least 30 minutes.', schedulePageTranslation.durationError));
        return;
      }
      await runAdminAction(() => api(`/api/routes/${route.id}`, {
        method: 'PUT',
        body: JSON.stringify({ durationMinutes: value })
      }), loadRoutesAndSchedules);
    });
    const deleteButton = adminActionButton('Delete', async () => {
      if (!confirm(`${text('Delete route', schedulePageTranslation.deleteRoute)} ${city(route.origin)} → ${city(route.destination)}?`)) return;
      await runAdminAction(() => api(`/api/routes/${route.id}`, { method: 'DELETE' }), loadRoutesAndSchedules);
    });
    deleteButton.classList.add('admin-table-delete');
    return el('tr', { class: 'admin-searchable-row' },
      el('td', { class: 'admin-table-route-cell' }, adminRoutePair(city(route.origin), city(route.destination))),
      el('td', {}, el('span', { class: 'admin-table-value' },
        `${route.durationMinutes} ${text('min', schedulePageTranslation.min)}`)),
      el('td', { class: 'admin-table-actions-cell' },
        el('div', { class: 'admin-actions admin-table-actions' },
          localizedActionButton(editButton, 'Edit'),
          localizedActionButton(deleteButton, 'Delete'))));
  });

  const scheduleRows = schedules.map(schedule => {
    const editButton = adminActionButton('Edit', async () => {
      const departAt = prompt(text('Edit departure (YYYY-MM-DD HH:mm)', schedulePageTranslation.editDeparture), schedule.departAt);
      if (departAt === null) return;
      const price = prompt(text('Edit ticket price', schedulePageTranslation.ticketPrice), String(schedule.price));
      if (price === null) return;
      const value = Number(price);
      if (!Number.isFinite(value) || value < 1) {
        setAdminError(text('Ticket price must be at least $1.', schedulePageTranslation.priceError));
        return;
      }
      await runAdminAction(() => api(`/api/schedules/${schedule.id}`, {
        method: 'PUT',
        body: JSON.stringify({ departAt, price: value })
      }), loadRoutesAndSchedules);
    });
    const deleteButton = adminActionButton('Delete', async () => {
      if (!confirm(text('Delete this schedule?', schedulePageTranslation.deleteSchedule))) return;
      await runAdminAction(() => api(`/api/schedules/${schedule.id}`, { method: 'DELETE' }), loadRoutesAndSchedules);
    });
    deleteButton.classList.add('admin-table-delete');
    return el('tr', { class: 'admin-searchable-row' },
      el('td', { class: 'admin-table-primary' },
        el('strong', {}, schedule.company),
        el('small', {}, schedule.busName || schedule.busType || text('Bus', schedulePageTranslation.bus))),
      el('td', { class: 'admin-table-route-cell' }, adminRoutePair(city(schedule.origin), city(schedule.destination))),
      el('td', { class: 'admin-table-primary admin-table-departure' },
        el('strong', {}, isKhmer()
          ? new Intl.DateTimeFormat('km-KH', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
            .format(new Date(schedule.departAt.replace(' ', 'T')))
          : fmtDate(schedule.departAt)),
        el('small', {}, fmtTime(schedule.departAt))),
      el('td', { class: 'admin-table-value' }, money(schedule.price)),
      el('td', { class: 'admin-table-actions-cell' },
        el('div', { class: 'admin-actions admin-table-actions' },
          localizedActionButton(editButton, 'Edit'),
          localizedActionButton(deleteButton, 'Delete'))));
  });

  const addScheduleButton = el('button', { class: 'btn schedule-add-button', type: 'button' },
    el('span', { class: 'schedule-add-icon', 'aria-hidden': 'true' }, '+'),
    el('span', {}, text('Add Schedule', schedulePageTranslation.addSchedule)));
  addScheduleButton.addEventListener('click', openModal);

  const scheduleToolbar = el('div', { class: 'schedule-toolbar' },
    el('div', {},
      el('span', { class: 'schedule-toolbar-kicker' },
        text('Schedule management', schedulePageTranslation.toolbarEyebrow)),
      el('h2', {}, text('Departures', schedulePageTranslation.departures))),
    addScheduleButton);

  results.append(
    scheduleToolbar,
    adminTableSection('Routes', ['Route', 'Duration', 'Actions'], routeRows, 'No routes found.', 'route', {
      title: schedulePageTranslation.routes,
      headers: [schedulePageTranslation.route, schedulePageTranslation.duration, schedulePageTranslation.actions],
      emptyMessage: schedulePageTranslation.noRoutes,
      itemLabel: 'ផ្លូវ',
      itemPlural: 'ផ្លូវ'
    }),
    adminTableSection('Schedules', ['Company / bus', 'Route', 'Departure', 'Fare', 'Actions'], scheduleRows, 'No schedules found.', 'schedule', {
      title: schedulePageTranslation.schedules,
      headers: [schedulePageTranslation.companyBus, schedulePageTranslation.route, schedulePageTranslation.departureColumn, schedulePageTranslation.fare, schedulePageTranslation.actions],
      emptyMessage: schedulePageTranslation.noSchedules,
      itemLabel: 'កាលវិភាគ',
      itemPlural: 'កាលវិភាគ'
    })
  );
}

async function init() {
  if (!await initializeAdminPage()) return;
  applyPageLanguage();
  document.addEventListener('languagechange', () => {
    applyPageLanguage();
    loadRoutesAndSchedules().catch(error => setAdminError(error.message));
  });
  try { await loadRoutesAndSchedules(); }
  catch (error) { setAdminError(error.message); }
}

init();
