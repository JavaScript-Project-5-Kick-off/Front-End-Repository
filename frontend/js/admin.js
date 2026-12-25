import {
  $, api, el, fmtDate, fmtTime, initializeAdminPage, money
} from './admin-shared.js';

const dashboard = $('#adminDashboard');
dashboard.classList.add('overview-dashboard');
const SVG_NS = 'http://www.w3.org/2000/svg';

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
    'aria-label': 'Line chart showing paid ticket revenue over the last six months'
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
    month: new Intl.DateTimeFormat('en', { month: 'short', timeZone: 'UTC' })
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
      marker.append(svgElement('title', {}, `${point.month} paid ticket revenue: ${money(point.value)}`));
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
    }, 'No paid ticket revenue recorded in this period yet.'));
  }

  return el('section', { class: 'card overview-panel overview-revenue' },
    el('div', { class: 'overview-panel-heading' },
      el('div', {},
        el('span', { class: 'overview-eyebrow' }, 'Order activity'),
        el('h2', {}, 'Revenue by month'),
        el('p', {}, 'Paid ticket payments · last 6 months')),
      el('span', { class: 'overview-period' }, 'LAST 6 MONTHS')),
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
        el('strong', { class: 'overview-seat-route' }, `${trip.from} → ${trip.to}`),
        el('span', { class: 'overview-seat-meta' }, `${trip.company} · ${fmtDate(trip.departAt)} · ${fmtTime(trip.departAt)}`)),
      el('span', { class: 'overview-seat-count' }, `${seats} seats`)),
    el('div', { class: 'overview-seat-track', 'aria-label': `${seats} of ${total} seats available` },
      el('span', { style: `width:${availability}%` })));
}

function seatAvailabilityPanel(trips) {
  const inventory = trips.slice(0, 7);
  return el('section', { class: 'card overview-panel overview-inventory' },
    el('div', { class: 'overview-panel-heading' },
      el('div', {},
        el('span', { class: 'overview-eyebrow' }, 'Upcoming departures'),
        el('h2', {}, 'Seat availability'),
        el('p', {}, 'Open seats on the next bookable trips')),
      el('span', { class: 'overview-panel-total' }, `${inventory.length} trips`)),
    inventory.length
      ? el('div', { class: 'overview-seat-list' }, ...inventory.map(seatInventoryItem))
      : el('p', { class: 'overview-empty' }, 'No upcoming trips are available for booking.'));
}

function statusBadge(status) {
  const key = ['pending', 'confirmed', 'cancelled'].includes(status) ? status : 'unknown';
  const label = status ? `${status[0].toLocaleUpperCase()}${status.slice(1)}` : 'Unknown';
  return el('span', { class: `overview-status overview-status-${key}` }, label);
}

function recentBookingsPanel(bookings) {
  const rows = bookings.slice(0, 5).map(booking =>
    el('tr', {},
      el('td', { class: 'overview-booking-code' }, booking.code),
      el('td', {},
        el('strong', {}, booking.passenger),
        el('small', {}, booking.phone || 'Passenger')),
      el('td', { class: 'overview-booking-route' }, `${booking.origin} → ${booking.destination}`),
      el('td', { class: 'overview-booking-price' }, money(booking.totalPrice)),
      el('td', {}, statusBadge(booking.status))));
  const table = el('table', { class: 'overview-orders-table' },
    el('thead', {},
      el('tr', {},
        el('th', {}, 'Booking'),
        el('th', {}, 'Customer'),
        el('th', {}, 'Route'),
        el('th', {}, 'Total'),
        el('th', {}, 'Status'))),
    el('tbody', {}, ...(rows.length ? rows : [
      el('tr', {}, el('td', { colspan: '5', class: 'overview-empty-cell' }, 'No bookings yet.'))
    ])));

  return el('section', { class: 'card overview-panel overview-orders' },
    el('div', { class: 'overview-panel-heading' },
      el('div', {},
        el('span', { class: 'overview-eyebrow' }, 'The latest'),
        el('h2', {}, 'Recent bookings')),
      el('a', { class: 'overview-text-link', href: 'admin-bookings.html' }, 'All bookings →')),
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
        el('span', {}, status[0].toLocaleUpperCase() + status.slice(1)),
        el('strong', {}, String(count))),
      el('div', { class: 'overview-breakdown-track', 'aria-label': `${percentage.toFixed(0)}% ${status}` },
        el('span', { class: `overview-breakdown-fill overview-breakdown-${status}`, style: `width:${percentage}%` })));
  });
  return el('section', { class: 'card overview-panel' },
    el('div', { class: 'overview-panel-heading' },
      el('div', {},
        el('span', { class: 'overview-eyebrow' }, 'Booking health'),
        el('h2', {}, 'Booking status'),
        el('p', {}, `${total} total booking${total === 1 ? '' : 's'}`)),
      el('a', { class: 'overview-text-link', href: 'admin-bookings.html' }, 'Manage →')),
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
        el('strong', {}, `${route.origin} → ${route.destination}`),
        el('span', {}, `${route.bookings} booking${route.bookings === 1 ? '' : 's'}`)),
      el('div', { class: 'overview-ranking-meta' }, `${money(route.value)} booked`),
      el('div', { class: 'overview-ranking-track', 'aria-label': `${route.bookings} booking${route.bookings === 1 ? '' : 's'}` },
        el('span', { style: `width:${route.bookings / maxBookings * 100}%` }))));
  return el('section', { class: 'card overview-panel' },
    el('div', { class: 'overview-panel-heading' },
      el('div', {},
        el('span', { class: 'overview-eyebrow' }, 'Most booked'),
        el('h2', {}, 'Popular routes'),
        el('p', {}, 'Based on non-cancelled bookings')),
      el('a', { class: 'overview-text-link', href: 'admin-routes.html' }, 'Routes →')),
    rows.length ? el('div', { class: 'overview-ranking-list' }, ...rows)
      : el('p', { class: 'overview-empty' }, 'Route rankings will appear when bookings are made.'));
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
      el('div', { class: 'overview-ranking-meta' }, `${bookings} booking${bookings === 1 ? '' : 's'} · booked value`),
      el('div', { class: 'overview-ranking-track', 'aria-label': `${money(sales)} booked value` },
        el('span', { style: `width:${sales / maxSales * 100}%` })));
  });
  return el('section', { class: 'card overview-panel' },
    el('div', { class: 'overview-panel-heading' },
      el('div', {},
        el('span', { class: 'overview-eyebrow' }, 'Operator snapshot'),
        el('h2', {}, 'Company performance'),
        el('p', {}, 'Non-cancelled booked value')),
      el('a', { class: 'overview-text-link', href: 'admin-companies.html' }, 'Companies →')),
    rows.length ? el('div', { class: 'overview-ranking-list' }, ...rows)
      : el('p', { class: 'overview-empty' }, 'Company results will appear when operators are added.'));
}

function seatWatchPanel(trips) {
  const lowSeatTrips = trips.filter(trip => Number(trip.availableSeats) <= 5);
  const rows = lowSeatTrips.slice(0, 4).map(trip =>
    el('article', { class: 'overview-watch-item' },
      el('div', {},
        el('strong', {}, `${trip.from} → ${trip.to}`),
        el('span', {}, `${trip.company} · ${fmtDate(trip.departAt)}`)),
      el('span', { class: 'overview-watch-count' }, `${trip.availableSeats} left`)));
  return el('section', { class: 'card overview-panel overview-watch' },
    el('div', { class: 'overview-panel-heading' },
      el('div', {},
        el('span', { class: 'overview-eyebrow' }, 'Keep an eye on'),
        el('h2', {}, 'Limited-seat trips')),
      el('span', { class: 'overview-watch-icon', 'aria-hidden': 'true' }, '!')),
    rows.length
      ? el('div', { class: 'overview-watch-list' }, ...rows)
      : el('p', { class: 'overview-empty' }, trips.length
        ? 'No upcoming trips are close to selling out.'
        : 'No upcoming trips are available to monitor.'));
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
  }, 'Export sales CSV');
}

function welcomeMessage() {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const name = $('#adminDisplayName')?.textContent.trim();
  const firstName = name && name.toLocaleLowerCase() !== 'bosona admin'
    ? name.split(/\s+/)[0]
    : 'admin';
  return `${greeting}, ${firstName}.`;
}

async function loadDashboard() {
  dashboard.replaceChildren(el('p', { class: 'card page-panel' }, 'Loading admin overview…'));
  try {
    const [report, bookings, routes, trips, finance] = await Promise.all([
      api('/api/admin/reports'),
      api('/api/admin/bookings'),
      api('/api/routes'),
      api('/api/trips'),
      api('/api/admin/finance')
    ]);
    const pending = bookings.filter(booking => booking.status === 'pending').length;
    const lowSeats = trips.filter(trip => Number(trip.availableSeats) <= 5).length;

    dashboard.replaceChildren(
      el('div', { class: 'overview-page' },
        el('header', { class: 'overview-header' },
          el('div', {},
            el('span', { class: 'overview-eyebrow' }, 'BoSoNa operations at a glance'),
            el('h2', {}, welcomeMessage()),
            el('p', {}, 'A clear view of ticket sales, routes, and upcoming departures.')),
          el('div', { class: 'overview-actions' },
            exportSalesButton(report.companies),
            el('a', { class: 'btn btn-primary', href: 'admin-bookings.html' }, 'Manage bookings →'))),
        el('div', { class: 'overview-stats' },
          metricCard('Bookings to review', pending, `${Number(report.summary.bookings)} active bookings`, '↗', 'pending'),
          metricCard('Paid ticket revenue', money(finance.income), `${finance.paidBookings} paid bookings`, '$', 'revenue'),
          metricCard('Routes in network', routes.length, 'Across Cambodia', '↔', 'routes'),
          metricCard('Limited-seat trips', lowSeats, '1-5 open seats remaining', '!', 'low')),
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
          'Revenue includes payments marked paid. Seat availability updates as bookings are made.')));
  } catch (error) {
    dashboard.replaceChildren(el('div', { class: 'card page-panel' },
      el('p', { class: 'err' }, error.message)));
  }
}

if (await initializeAdminPage()) {
  document.querySelector('.admin-page-heading')?.remove();
  loadDashboard();
}
