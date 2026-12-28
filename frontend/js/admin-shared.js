import { $, api, clearSession, el, ensureSession, fmtDate, fmtTime, money, pageHref } from './shared.js';

export { $, api, el, fmtDate, fmtTime, money };

export function adminRoutePair(origin, destination) {
  return el('span', { class: 'admin-route-pair' },
    el('span', { class: 'admin-route-origin' }, origin || '—'),
    el('span', { class: 'admin-route-arrow', 'aria-hidden': 'true' }, '→'),
    el('span', { class: 'admin-route-destination' }, destination || '—'));
}

export function adminTableSection(title, headers, rows, emptyMessage, itemLabel) {
  const table = el('table', { class: `admin-data-table admin-data-table-${title.toLocaleLowerCase()}` },
    el('thead', {},
      el('tr', {}, ...headers.map(header => el('th', { scope: 'col' }, header)))),
    el('tbody', {}, ...rows));
  return el('section', { class: 'card dashboard-panel admin-table-section' },
    el('div', { class: 'admin-table-heading' },
      el('h2', {}, title),
      el('span', { class: 'admin-table-count' },
        `${rows.length} ${rows.length === 1 ? itemLabel : `${itemLabel}s`}`)),
    rows.length
      ? el('div', { class: 'admin-table-wrap' }, table)
      : el('p', { class: 'admin-table-empty' }, emptyMessage));
}

export const ADMIN_FEATURES = [
  { id: 'overview', name: 'Overview', href: 'admin.html', group: 'Workspace', icon: '▦' },
  { id: 'bookings', name: 'Bookings', href: 'admin-bookings.html', group: 'Operations', icon: '▤' },
  { id: 'routes', name: 'Routes & Schedules', href: 'admin-routes.html', group: 'Operations', icon: '↔' },
  { id: 'finance', name: 'Income & Expenses', href: 'admin-finance.html', group: 'Finance', icon: '$' },
  { id: 'users', name: 'Users', href: 'admin-users.html', group: 'Management', icon: '♙' },
  { id: 'companies', name: 'Companies', href: 'admin-companies.html', group: 'Management', icon: '▧' },
  { id: 'buses', name: 'Buses', href: 'admin-buses.html', group: 'Management', icon: '▰' }
];

function mountAdminShell() {
  const active = document.body.dataset.adminCurrent || 'overview';
  const navigation = $('#adminFeatureNav');
  const main = $('main');
  const hero = main.querySelector('.page-hero');
  const section = main.querySelector('.section');
  const container = section.querySelector('.container');
  const heroContent = hero.querySelector('.container');

  let currentGroup = '';
  ADMIN_FEATURES.forEach(feature => {
    if (feature.group !== currentGroup) {
      currentGroup = feature.group;
      navigation.append(el('span', { class: 'admin-nav-group' }, currentGroup));
    }
    navigation.append(el('a', {
      href: feature.href,
      class: feature.id === active ? 'active' : '',
      'data-feature': feature.id,
      'aria-current': feature.id === active ? 'page' : false
    }, el('span', { class: 'admin-feature-icon', 'aria-hidden': 'true' }, feature.icon), feature.name));
  });

  hero.replaceChildren(...Array.from(heroContent.childNodes));
  hero.className = 'admin-page-heading';
  section.className = 'admin-page-content';
  container.className = 'admin-content-container';

  const sidebar = el('aside', { class: 'admin-sidebar' },
    el('a', { class: 'admin-brand', href: pageHref('index.html') },
      el('span', { class: 'admin-brand-mark', 'aria-hidden': 'true' }, 'B'),
      el('span', {}, 'BoSoNa', el('small', {}, 'BUS TICKETS'))),
    navigation,
    el('div', { class: 'admin-sidebar-foot' },
      el('span', {}, 'Platform administration'),
      el('a', { href: pageHref('index.html') }, '← Back to website')));

  const search = el('input', {
    id: 'adminSearch',
    type: 'search',
    placeholder: 'Search users, buses, routes, bookings, expenses…',
    'aria-label': 'Search dashboard records'
  });
  search.addEventListener('input', () => {
    const query = search.value.trim().toLocaleLowerCase();
    document.querySelectorAll('.admin-feature-card, .admin-record, .admin-searchable-row').forEach(record => {
      record.hidden = Boolean(query && !record.textContent.toLocaleLowerCase().includes(query));
    });
  });

  const displayName = el('strong', { id: 'adminDisplayName' }, 'Administrator');
  const workspace = el('div', { class: 'admin-topbar' },
    el('label', { class: 'admin-search' }, search),
    el('div', { class: 'admin-account' },
      el('span', { class: 'admin-avatar', 'aria-hidden': 'true' }, 'AD'),
      el('span', { class: 'admin-account-name' }, displayName, el('small', {}, 'Platform administrator')),
      el('button', {
        class: 'admin-logout',
        type: 'button',
        onclick: () => {
          clearSession();
          location.href = 'account.html';
        }
      }, 'Log out')));

  const header = $('#siteHeader');
  const footer = $('#siteFooter');
  if (header) header.remove();
  if (footer) footer.remove();
  main.className = 'admin-workspace';
  main.replaceChildren(workspace, hero, section);
  document.body.append(el('div', { class: 'admin-shell' }, sidebar, main));
  return displayName;
}

export async function initializeAdminPage() {
  const displayName = mountAdminShell();

  const user = await ensureSession();
  if (user && user.role === 'admin') {
    displayName.textContent = user.name;
    return true;
  }

  const content = $('#adminFeatureContent') || $('#adminDashboard');
  if (content) {
    content.replaceChildren(el('div', { class: 'card page-panel' },
      el('p', {}, user ? 'This page is available to administrator accounts.' : 'Log in with an administrator account to continue.'),
      el('a', { class: 'btn btn-primary', href: 'account.html' }, 'Go to Account')));
  }
  return false;
}

export function adminRecord(description, actions = []) {
  return el('div', { class: 'admin-record' },
    el('p', {}, description),
    actions.length ? el('div', { class: 'admin-actions' }, ...actions) : '');
}

export function adminActionButton(label, handler) {
  return el('button', { class: 'btn btn-secondary', type: 'button', onclick: handler }, label);
}

export function adminSection(title, rows, emptyMessage) {
  return el('section', { class: 'card dashboard-panel' },
    el('h2', {}, title),
    rows.length ? el('div', { class: 'dashboard-list' }, ...rows) : el('p', { class: 'sub' }, emptyMessage));
}

export function setAdminError(message) {
  const notice = $('#adminNotice');
  if (notice) notice.textContent = message;
}

export async function runAdminAction(action, reload) {
  setAdminError('');
  try {
    await action();
    await reload();
  } catch (error) {
    setAdminError(error.message);
  }
}
