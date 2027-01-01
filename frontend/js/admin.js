import {
  $, api, el, fmtDate, fmtTime, initializeAdminPage, money
} from './admin-shared.js';

const dashboard = $('#adminDashboard');
dashboard.classList.add('overview-dashboard');
const SVG_NS = 'http://www.w3.org/2000/svg';
const khmer = {
  chartAria: 'ក្រាហ្វបង្ហាញចំណូលពីសំបុត្រដែលបានបង់ក្នុងរយៈពេលប្រាំមួយខែចុងក្រោយ',
  loadingOverview: 'កំពុងផ្ទុកទិដ្ឋភាពទូទៅរបស់អ្នកគ្រប់គ្រង…',
  paidRevenue: 'ចំណូលពីសំបុត្រដែលបានបង់',
  noRevenue: 'មិនទាន់មានចំណូលពីសំបុត្រដែលបានបង់ក្នុងរយៈពេលនេះទេ',
  orderActivity: 'សកម្មភាពការបញ្ជាទិញ',
  revenueByMonth: 'ចំណូលតាមខែ',
  lastSixMonths: 'ប្រាំមួយខែចុងក្រោយ',
  paidPayments: 'ការទូទាត់សំបុត្រដែលបានបង់ · ៦ ខែចុងក្រោយ',
  upcomingDepartures: 'ការចេញដំណើរឆាប់ៗនេះ',
  seatAvailability: 'កៅអីដែលនៅទំនេរ',
  openSeatsNextTrips: 'កៅអីទំនេរសម្រាប់ការធ្វើដំណើរដែលអាចកក់បានបន្ទាប់',
  trips: 'ជើងដំណើរ',
  noUpcomingTrips: 'មិនមានជើងដំណើរដែលអាចកក់បានទេ',
  seats: 'កៅអី',
  available: 'នៅទំនេរ',
  of: 'ក្នុងចំណោម',
  morning: 'អរុណសួស្តី',
  afternoon: 'សួស្តីពេលរសៀល',
  evening: 'សួស្តីពេលល្ងាច',
  admin: 'អ្នកគ្រប់គ្រង',
  operationsAtGlance: 'សង្ខេបប្រតិបត្តិការ BoSoNa',
  clearView: 'ទិដ្ឋភាពច្បាស់លាស់អំពីការលក់សំបុត្រ ផ្លូវ និងការចេញដំណើរឆាប់ៗនេះ',
  exportSales: 'នាំចេញ CSV ការលក់',
  manageBookings: 'គ្រប់គ្រងការកក់ →',
  paidTicketRevenue: 'ចំណូលសំបុត្រដែលបានបង់',
  paidBookings: 'ការកក់ដែលបានបង់',
  routesInNetwork: 'ផ្លូវក្នុងបណ្តាញ',
  acrossCambodia: 'ទូទាំងប្រទេសកម្ពុជា',
  limitedSeatTrips: 'ជើងដំណើរកៅអីនៅសល់តិច',
  openSeatsRemaining: 'នៅសល់កៅអីទំនេរ ១-៥',
  bookings: 'ការកក់',
  customer: 'អតិថិជន',
  passenger: 'អ្នកដំណើរ',
  route: 'ផ្លូវ',
  total: 'សរុប',
  status: 'ស្ថានភាព',
  noBookings: 'មិនទាន់មានការកក់ទេ',
  latest: 'ចុងក្រោយបំផុត',
  recentBookings: 'ការកក់ថ្មីៗ',
  allBookings: 'ការកក់ទាំងអស់ →',
  bookingHealth: 'ស្ថានភាពការកក់',
  bookingStatus: 'ស្ថានភាពការកក់',
  totalBookings: 'ការកក់សរុប',
  manage: 'គ្រប់គ្រង →',
  pending: 'កំពុងរង់ចាំ',
  confirmed: 'បានបញ្ជាក់',
  cancelled: 'បានបោះបង់',
  unknown: 'មិនស្គាល់',
  mostBooked: 'កក់ច្រើនជាងគេ',
  popularRoutes: 'ផ្លូវពេញនិយម',
  nonCancelledBookings: 'ផ្អែកលើការកក់ដែលមិនបានបោះបង់',
  routes: 'ផ្លូវ →',
  bookingCount: 'ការកក់',
  booked: 'បានកក់',
  routeRankings: 'ចំណាត់ថ្នាក់ផ្លូវនឹងបង្ហាញនៅពេលមានការកក់',
  operatorSnapshot: 'សង្ខេបក្រុមហ៊ុនដឹកជញ្ជូន',
  companyPerformance: 'លទ្ធផលក្រុមហ៊ុន',
  nonCancelledValue: 'តម្លៃការកក់ដែលមិនបានបោះបង់',
  companies: 'ក្រុមហ៊ុន →',
  bookedValue: 'តម្លៃបានកក់',
  companyResults: 'លទ្ធផលក្រុមហ៊ុននឹងបង្ហាញនៅពេលបន្ថែមក្រុមហ៊ុនដឹកជញ្ជូន',
  keepAnEye: 'តាមដាន',
  left: 'នៅសល់',
  noTripsNearSoldOut: 'គ្មានជើងដំណើរដែលជិតអស់កៅអីទេ',
  noTripsToMonitor: 'គ្មានជើងដំណើរសម្រាប់តាមដានទេ',
  revenueFootnote: 'ចំណូលរាប់បញ្ចូលការទូទាត់ដែលបានសម្គាល់ថាបានបង់។ កៅអីទំនេរនឹងធ្វើបច្ចុប្បន្នភាពនៅពេលមានការកក់។'
};
const citiesKm = {
  'Phnom Penh': 'ភ្នំពេញ',
  'Siem Reap': 'សៀមរាប',
  'Battambang': 'បាត់ដំបង',
  'Sihanoukville': 'ព្រះសីហនុ',
  'Kampot': 'កំពត',
  'Kampong Cham': 'កំពង់ចាម'
};
const isKhmer = () => document.body.dataset.language === 'km';
const tr = (english, key) => isKhmer() ? (khmer[key] || english) : english;
const cityName = name => isKhmer() ? (citiesKm[name] || name) : name;
const formatTripDate = value => isKhmer()
  ? new Intl.DateTimeFormat('km-KH', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(value.replace(' ', 'T')))
  : fmtDate(value);

function svgElement(tag, attributes = {}, text = '') {
  const node = document.createElementNS(SVG_NS, tag);
  Object.entries(attributes).forEach(([name, value]) => node.setAttribute(name, String(value)));
  if (text) node.textContent = text;
  return node;
}

function metricCard(label, value, note, icon, variant) {
  return el('article', { class: `card overview-stat overview-stat-${variant}` },
    el('div', { class: 'overview-stat-heading' },
      el('span', { class: 'overview-stat-label' }, label),
      el('span', { class: 'overview-stat-icon', 'aria-hidden': 'true' }, icon)),
    el('strong', { class: 'overview-stat-value' }, String(value)),
    el('span', { class: 'overview-stat-note' }, note));
}

function revenueChart(monthly) {
  const data = Array.isArray(monthly) ? monthly : [];
  const values = data.map(item => Math.max(0, Number(item.income) || 0));
  const maxValue = Math.max(100, ...values);
  const plotLeft = 62;
  const plotRight = 742;
  const plotTop = 24;
  const plotBottom = 218;
  const plotHeight = plotBottom - plotTop;
  const plotWidth = plotRight - plotLeft;
  const chart = svgElement('svg', {
    class: 'overview-chart',
    viewBox: '0 0 760 264',
    role: 'img',
    'aria-label': tr('Line chart showing paid ticket revenue over the last six months', 'chartAria')
  });

  for (let tick = 0; tick <= 4; tick++) {
    const ratio = tick / 4;
    const y = plotBottom - ratio * plotHeight;
    chart.append(
      svgElement('line', { x1: plotLeft, y1: y, x2: plotRight, y2: y, class: 'overview-chart-gridline' }),
      svgElement('text', { x: plotLeft - 10, y: y + 4, 'text-anchor': 'end', class: 'overview-chart-axis' }, money(maxValue * ratio))
    );
  }

  const points = data.map((item, index) => ({
    x: plotLeft + (data.length <= 1 ? plotWidth / 2 : plotWidth * index / (data.length - 1)),
    y: plotBottom - values[index] / maxValue * plotHeight,
    value: values[index],
    month: new Intl.DateTimeFormat(isKhmer() ? 'km-KH' : 'en', { month: 'short', timeZone: 'UTC' })
      .format(new Date(`${item.month}-01T00:00:00.000Z`))
  }));
  if (points.length) {
    const line = points.map((point, index) => `${index ? 'L' : 'M'} ${point.x} ${point.y}`).join(' ');
    const area = `${line} L ${points[points.length - 1].x} ${plotBottom} L ${points[0].x} ${plotBottom} Z`;
    chart.append(
      svgElement('path', { d: area, class: 'overview-chart-area' }),
      svgElement('path', { d: line, class: 'overview-chart-line' }));
    points.forEach(point => {
      const marker = svgElement('circle', {
        cx: point.x, cy: point.y, r: 5, class: 'overview-chart-point'
      });
      marker.append(svgElement('title', {}, `${point.month} ${tr('paid ticket revenue', 'paidRevenue')}: ${money(point.value)}`));
      chart.append(marker,
        svgElement('text', {
          x: point.x, y: 244, 'text-anchor': 'middle', class: 'overview-chart-axis'
        }, point.month));
    });
  }

  if (!values.some(value => value > 0)) {
    chart.append(svgElement('text', {
      x: (plotLeft + plotRight) / 2,
      y: plotTop + 18,
      'text-anchor': 'middle',
      class: 'overview-chart-empty'
    }, tr('No paid ticket revenue recorded in this period yet.', 'noRevenue')));
  }

  return el('section', { class: 'card overview-panel overview-revenue' },
    el('div', { class: 'overview-panel-heading' },
      el('div', {},
        el('span', { class: 'overview-eyebrow' }, tr('Order activity', 'orderActivity')),
        el('h2', {}, tr('Revenue by month', 'revenueByMonth')),
        el('p', {}, tr('Paid ticket payments · last 6 months', 'paidPayments'))),
      el('span', { class: 'overview-period' }, tr('LAST 6 MONTHS', 'lastSixMonths'))),
    chart);
}

function seatInventoryItem(trip) {
  const seats = Math.max(0, Number(trip.availableSeats) || 0);
  const total = Math.max(0, Number(trip.totalSeats) || 0);
  const availability = total ? Math.min(100, seats / total * 100) : 0;
  const low = seats <= 5;
  return el('article', { class: `overview-seat-item ${low ? 'is-low' : ''}` },
    el('div', { class: 'overview-seat-details' },
      el('div', {},
        el('strong', { class: 'overview-seat-route' }, `${cityName(trip.from)} → ${cityName(trip.to)}`),
        el('span', { class: 'overview-seat-meta' }, `${trip.company} · ${formatTripDate(trip.departAt)} · ${fmtTime(trip.departAt)}`)),
      el('span', { class: 'overview-seat-count' }, `${seats} ${tr('seats', 'seats')}`)),
    el('div', { class: 'overview-seat-track', 'aria-label': `${seats} ${tr('of', 'of') || 'of'} ${total} ${tr('seats', 'seats')} ${tr('available', 'available')}` },
      el('span', { style: `width:${availability}%` })));
}

function seatAvailabilityPanel(trips) {
  const inventory = trips.slice(0, 7);
  return el('section', { class: 'card overview-panel overview-inventory' },
    el('div', { class: 'overview-panel-heading' },
      el('div', {},
        el('span', { class: 'overview-eyebrow' }, tr('Upcoming departures', 'upcomingDepartures')),
        el('h2', {}, tr('Seat availability', 'seatAvailability')),
        el('p', {}, tr('Open seats on the next bookable trips', 'openSeatsNextTrips'))),
      el('span', { class: 'overview-panel-total' }, `${inventory.length} ${tr('trips', 'trips')}`)),
    inventory.length
      ? el('div', { class: 'overview-seat-list' }, ...inventory.map(seatInventoryItem))
      : el('p', { class: 'overview-empty' }, tr('No upcoming trips are available for booking.', 'noUpcomingTrips')));
}

function statusBadge(status) {
  const key = ['pending', 'confirmed', 'cancelled'].includes(status) ? status : 'unknown';
  const label = isKhmer()
    ? tr('Unknown', key)
    : status ? `${status[0].toLocaleUpperCase()}${status.slice(1)}` : 'Unknown';
  return el('span', { class: `overview-status overview-status-${key}` }, label);
}

function recentBookingsPanel(bookings) {
  const rows = bookings.slice(0, 5).map(booking =>
    el('tr', {},
      el('td', { class: 'overview-booking-code' }, booking.code),
      el('td', {},
        el('strong', {}, booking.passenger),
        el('small', {}, booking.phone || tr('Passenger', 'passenger'))),
      el('td', { class: 'overview-booking-route' }, `${cityName(booking.origin)} → ${cityName(booking.destination)}`),
      el('td', { class: 'overview-booking-price' }, money(booking.totalPrice)),
      el('td', {}, statusBadge(booking.status))));
  const table = el('table', { class: 'overview-orders-table' },
    el('thead', {},
      el('tr', {},
        el('th', {}, tr('Booking', 'bookings')),
        el('th', {}, tr('Customer', 'customer')),
        el('th', {}, tr('Route', 'route')),
        el('th', {}, tr('Total', 'total')),
        el('th', {}, tr('Status', 'status')))),
    el('tbody', {}, ...(rows.length ? rows : [
      el('tr', {}, el('td', { colspan: '5', class: 'overview-empty-cell' }, tr('No bookings yet.', 'noBookings')))
    ])));

  return el('section', { class: 'card overview-panel overview-orders' },
    el('div', { class: 'overview-panel-heading' },
      el('div', {},
        el('span', { class: 'overview-eyebrow' }, tr('The latest', 'latest')),
        el('h2', {}, tr('Recent bookings', 'recentBookings'))),
      el('a', { class: 'overview-text-link', href: 'admin-bookings.html' }, tr('All bookings →', 'allBookings'))),
    el('div', { class: 'overview-table-wrap' }, table));
}

function bookingStatusPanel(bookings) {
  const total = bookings.length;
  const statuses = ['pending', 'confirmed', 'cancelled'];
  const rows = statuses.map(status => {
    const count = bookings.filter(booking => booking.status === status).length;
    const percentage = total ? count / total * 100 : 0;
    return el('div', { class: 'overview-breakdown-item' },
      el('div', { class: 'overview-breakdown-heading' },
        el('span', {}, isKhmer() ? tr(status, status) : status[0].toLocaleUpperCase() + status.slice(1)),
        el('strong', {}, String(count))),
      el('div', { class: 'overview-breakdown-track', 'aria-label': `${percentage.toFixed(0)}% ${tr(status, status)}` },
        el('span', { class: `overview-breakdown-fill overview-breakdown-${status}`, style: `width:${percentage}%` })));
  });
  return el('section', { class: 'card overview-panel' },
    el('div', { class: 'overview-panel-heading' },
      el('div', {},
        el('span', { class: 'overview-eyebrow' }, tr('Booking health', 'bookingHealth')),
        el('h2', {}, tr('Booking status', 'bookingStatus')),
        el('p', {}, `${total} ${tr('total bookings', 'totalBookings')}`)),
      el('a', { class: 'overview-text-link', href: 'admin-bookings.html' }, tr('Manage →', 'manage'))),
    el('div', { class: 'overview-breakdown-list' }, ...rows));
}

function popularRoutesPanel(bookings) {
  const routes = new Map();
  bookings.filter(booking => booking.status !== 'cancelled').forEach(booking => {
    const origin = booking.origin || 'Unknown';
    const destination = booking.destination || 'Unknown';
    const key = `${origin}\0${destination}`;
    const route = routes.get(key) || { origin, destination, bookings: 0, value: 0 };
    route.bookings += 1;
    route.value += Number(booking.totalPrice) || 0;
    routes.set(key, route);
  });
  const ranked = [...routes.values()]
    .sort((a, b) => b.bookings - a.bookings || b.value - a.value)
    .slice(0, 4);
  const maxBookings = Math.max(1, ...ranked.map(route => route.bookings));
  const rows = ranked.map(route =>
    el('article', { class: 'overview-ranking-item' },
      el('div', { class: 'overview-ranking-heading' },
        el('strong', {}, `${cityName(route.origin)} → ${cityName(route.destination)}`),
        el('span', {}, `${route.bookings} ${tr('bookings', 'bookings')}`)),
      el('div', { class: 'overview-ranking-meta' }, `${money(route.value)} ${tr('booked', 'booked')}`),
      el('div', { class: 'overview-ranking-track', 'aria-label': `${route.bookings} ${tr('bookings', 'bookings')}` },
        el('span', { style: `width:${route.bookings / maxBookings * 100}%` }))));
  return el('section', { class: 'card overview-panel' },
    el('div', { class: 'overview-panel-heading' },
      el('div', {},
        el('span', { class: 'overview-eyebrow' }, tr('Most booked', 'mostBooked')),
        el('h2', {}, tr('Popular routes', 'popularRoutes')),
        el('p', {}, tr('Based on non-cancelled bookings', 'nonCancelledBookings'))),
      el('a', { class: 'overview-text-link', href: 'admin-routes.html' }, tr('Routes →', 'routes'))),
    rows.length ? el('div', { class: 'overview-ranking-list' }, ...rows)
      : el('p', { class: 'overview-empty' }, tr('Route rankings will appear when bookings are made.', 'routeRankings')));
}

function companyPerformancePanel(companies) {
  const ranked = [...companies]
    .sort((a, b) => (Number(b.sales) || 0) - (Number(a.sales) || 0))
    .slice(0, 4);
  const maxSales = Math.max(1, ...ranked.map(company => Number(company.sales) || 0));
  const rows = ranked.map(company => {
    const sales = Number(company.sales) || 0;
    const bookings = Number(company.bookings) || 0;
    return el('article', { class: 'overview-ranking-item' },
      el('div', { class: 'overview-ranking-heading' },
        el('strong', {}, company.name),
        el('span', {}, money(sales))),
      el('div', { class: 'overview-ranking-meta' }, `${bookings} ${tr('bookings', 'bookings')} · ${tr('booked value', 'bookedValue')}`),
      el('div', { class: 'overview-ranking-track', 'aria-label': `${money(sales)} ${tr('booked value', 'bookedValue')}` },
        el('span', { style: `width:${sales / maxSales * 100}%` })));
  });
  return el('section', { class: 'card overview-panel' },
    el('div', { class: 'overview-panel-heading' },
      el('div', {},
        el('span', { class: 'overview-eyebrow' }, tr('Operator snapshot', 'operatorSnapshot')),
        el('h2', {}, tr('Company performance', 'companyPerformance')),
        el('p', {}, tr('Non-cancelled booked value', 'nonCancelledValue'))),
      el('a', { class: 'overview-text-link', href: 'admin-companies.html' }, tr('Companies →', 'companies'))),
    rows.length ? el('div', { class: 'overview-ranking-list' }, ...rows)
      : el('p', { class: 'overview-empty' }, tr('Company results will appear when operators are added.', 'companyResults')));
}

function seatWatchPanel(trips) {
  const lowSeatTrips = trips.filter(trip => Number(trip.availableSeats) <= 5);
  const rows = lowSeatTrips.slice(0, 4).map(trip =>
    el('article', { class: 'overview-watch-item' },
      el('div', {},
        el('strong', {}, `${cityName(trip.from)} → ${cityName(trip.to)}`),
        el('span', {}, `${trip.company} · ${formatTripDate(trip.departAt)}`)),
      el('span', { class: 'overview-watch-count' }, `${trip.availableSeats} ${tr('left', 'left')}`)));
  return el('section', { class: 'card overview-panel overview-watch' },
    el('div', { class: 'overview-panel-heading' },
      el('div', {},
        el('span', { class: 'overview-eyebrow' }, tr('Keep an eye on', 'keepAnEye')),
        el('h2', {}, tr('Limited-seat trips', 'limitedSeatTrips'))),
      el('span', { class: 'overview-watch-icon', 'aria-hidden': 'true' }, '!')),
    rows.length
      ? el('div', { class: 'overview-watch-list' }, ...rows)
      : el('p', { class: 'overview-empty' }, trips.length
        ? tr('No upcoming trips are close to selling out.', 'noTripsNearSoldOut')
        : tr('No upcoming trips are available to monitor.', 'noTripsToMonitor')));
}

function exportSalesButton(companies) {
  return el('button', {
    class: 'btn btn-secondary overview-export',
    type: 'button',
    onclick: () => {
      const csv = ['Company,Bookings,Sales', ...companies.map(company =>
        `"${company.name.replace(/"/g, '""')}",${company.bookings},"${company.sales}"`)].join('\n');
      const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'bosona-sales-report.csv';
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(url), 0);
    }
  }, tr('Export sales CSV', 'exportSales'));
}

function welcomeMessage() {
  const hour = new Date().getHours();
  const greeting = hour < 12
    ? tr('Good morning', 'morning')
    : hour < 18 ? tr('Good afternoon', 'afternoon') : tr('Good evening', 'evening');
  const name = $('#adminDisplayName')?.textContent.trim();
  const firstName = name && name.toLocaleLowerCase() !== 'bosona admin'
    ? name.split(/\s+/)[0]
    : tr('admin', 'admin');
  return `${greeting}, ${firstName}.`;
}

async function loadDashboard() {
  dashboard.replaceChildren(el('p', { class: 'card page-panel loading-state', 'aria-busy': 'true' },
    tr('Loading admin overview…', 'loadingOverview') || 'Loading admin overview…'));
  try {
    const [report, bookings, routes, trips, finance] = await Promise.all([
      api('/api/admin/reports'),
      api('/api/admin/bookings'),
      api('/api/routes'),
      api('/api/trips'),
      api('/api/admin/finance')
    ]);
    const lowSeats = trips.filter(trip => Number(trip.availableSeats) <= 5).length;

    dashboard.replaceChildren(
      el('div', { class: 'overview-page' },
        el('header', { class: 'overview-header' },
          el('div', {},
            el('span', { class: 'overview-eyebrow' }, tr('BoSoNa operations at a glance', 'operationsAtGlance')),
            el('h2', {}, welcomeMessage()),
            el('p', {}, tr('A clear view of ticket sales, routes, and upcoming departures.', 'clearView'))),
          el('div', { class: 'overview-actions' },
            exportSalesButton(report.companies),
            el('a', { class: 'btn btn-primary', href: 'admin-bookings.html' }, tr('Manage bookings →', 'manageBookings')))),
        el('div', { class: 'overview-stats' },
          metricCard(tr('Paid ticket revenue', 'paidTicketRevenue'), money(finance.income), `${finance.paidBookings} ${tr('paid bookings', 'paidBookings')}`, '$', 'revenue'),
          metricCard(tr('Routes in network', 'routesInNetwork'), routes.length, tr('Across Cambodia', 'acrossCambodia'), '↔', 'routes'),
          metricCard(tr('Limited-seat trips', 'limitedSeatTrips'), lowSeats, tr('1-5 open seats remaining', 'openSeatsRemaining'), '!', 'low')),
        el('div', { class: 'overview-primary-grid' },
          revenueChart(finance.monthly),
          seatAvailabilityPanel(trips)),
        el('div', { class: 'overview-lower-grid' },
          recentBookingsPanel(bookings),
          seatWatchPanel(trips)),
        el('div', { class: 'overview-insights-grid' },
          bookingStatusPanel(bookings),
          popularRoutesPanel(bookings),
          companyPerformancePanel(report.companies)),
        el('p', { class: 'overview-footnote' },
          tr('Revenue includes payments marked paid. Seat availability updates as bookings are made.', 'revenueFootnote'))));
  } catch (error) {
    dashboard.replaceChildren(el('div', { class: 'card page-panel' },
      el('p', { class: 'err' }, error.message)));
  }
}

if (await initializeAdminPage()) {
  document.querySelector('.admin-page-heading')?.remove();
  loadDashboard();
  document.addEventListener('languagechange', () => loadDashboard());
}
