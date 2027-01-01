import { $, api, clearSession, detectLive, el, money, pageHref, state } from './shared.js';
import { getLanguage, mountLayout, syncAccountNavigation } from './layout.js';
import { createTicketCard } from './tickets.js';

mountLayout();
const forms = $('#accountForms');
const customerAccount = $('#customerAccount');
const message = $('#accountMessage');
const loginForm = $('#loginForm');
const registerForm = $('#registerForm');
const loginTab = $('#loginTab');
const registerTab = $('#registerTab');

const CUSTOMER_TEXT = {
  en: {
    workspace: 'Customer workspace', overview: 'Overview', myTrips: 'My trips', profile: 'My profile',
    welcome: 'Welcome, {name}!',
    overviewTitle: 'Your travel dashboard', overviewDescription: 'Keep track of your bookings and upcoming journeys.',
    upcomingTrips: 'Upcoming trips', totalBookings: 'Total bookings', completedTrips: 'Completed trips',
    tripActivity: 'Trip activity', nextTrip: 'Your next trip', noUpcoming: 'You have no upcoming trips.',
    viewTrips: 'View all trips →', quickActions: 'Quick actions', bookTrip: 'Find a trip',
    bookTripDescription: 'Search routes and reserve your seat.', tripHistory: 'Booking history',
    tripHistoryDescription: 'View tickets, trip details, and booking status.',
    profileDescription: 'Your account details and support options.',
    all: 'All bookings', upcoming: 'Upcoming', past: 'Past trips', cancelled: 'Cancelled',
    noBookings: 'No bookings yet. Find a trip to get started.',
    noFilteredBookings: 'No bookings match this filter.',
    bookingHistory: 'Your bookings', departure: 'Departure', seats: 'Seats', total: 'Total',
    bookingCode: 'Booking code', viewTicket: 'View ticket and actions', passenger: 'Passenger',
    accountDetails: 'Account details', fullName: 'Full name', email: 'Email',
    customerAccount: 'Customer account', support: 'Need help?', contactSupport: 'Contact BoSoNa support',
    browseRoutes: 'Browse routes', logout: 'Log out', backToWebsite: '← Back to website',
    search: 'Search trips, routes, or booking codes…',
    searchLabel: 'Search your bookings by route or booking code', language: 'Choose language',
    switchEnglish: 'Switch to English', switchKhmer: 'Switch to Khmer',
    changePhoto: 'Change profile photo', photoSaved: 'Profile photo saved in this browser.',
    photoInvalid: 'Choose a JPG, PNG, or WebP image.', photoTooLarge: 'Choose an image smaller than 8 MB.',
    photoSaveFailed: 'Could not save this image. Try a smaller photo.',
    photoDialogTitle: 'Edit profile photo',
    photoDialogDescription: 'Choose a photo from your device. It will be cropped and saved in this browser.',
    choosePhoto: 'Choose photo', removePhoto: 'Remove photo', cancelEdit: 'Cancel',
    photoRemoved: 'Profile photo removed.',
    loading: 'Loading your bookings…', bookingsError: 'Your booking history could not be loaded.',
    retry: 'Try again', error: 'Error', confirmed: 'Confirmed', pending: 'Pending', cancelledStatus: 'Cancelled',
    upcomingStatus: 'Upcoming', completedStatus: 'Completed', helpText: 'For booking assistance, send us a message and include your booking code if you have one.'
  },
  km: {
    workspace: 'កន្លែងធ្វើការរបស់អតិថិជន', overview: 'ទិដ្ឋភាពទូទៅ', myTrips: 'ការធ្វើដំណើររបស់ខ្ញុំ', profile: 'ប្រវត្តិរូបរបស់ខ្ញុំ',
    welcome: 'សូមស្វាគមន៍ {name}!',
    overviewTitle: 'ផ្ទាំងគ្រប់គ្រងការធ្វើដំណើរ', overviewDescription: 'តាមដានការកក់ និងដំណើរខាងមុខរបស់អ្នក។',
    upcomingTrips: 'ដំណើរខាងមុខ', totalBookings: 'ការកក់សរុប', completedTrips: 'ដំណើរដែលបានបញ្ចប់',
    tripActivity: 'សកម្មភាពធ្វើដំណើរ', nextTrip: 'ដំណើរបន្ទាប់របស់អ្នក', noUpcoming: 'អ្នកមិនមានដំណើរខាងមុខទេ។',
    viewTrips: 'មើលដំណើរទាំងអស់ →', quickActions: 'សកម្មភាពរហ័ស', bookTrip: 'ស្វែងរកដំណើរ',
    bookTripDescription: 'ស្វែងរកផ្លូវ និងកក់កៅអីរបស់អ្នក។', tripHistory: 'ប្រវត្តិការកក់',
    tripHistoryDescription: 'មើលសំបុត្រ ព័ត៌មានដំណើរ និងស្ថានភាពការកក់។',
    profileDescription: 'ព័ត៌មានគណនី និងជំនួយរបស់អ្នក។',
    all: 'ការកក់ទាំងអស់', upcoming: 'ដំណើរខាងមុខ', past: 'ដំណើរមុន', cancelled: 'បានលុបចោល',
    noBookings: 'មិនទាន់មានការកក់ទេ។ ស្វែងរកដំណើរដើម្បីចាប់ផ្តើម។',
    noFilteredBookings: 'មិនមានការកក់ដែលត្រូវនឹងតម្រងនេះទេ។',
    bookingHistory: 'ការកក់របស់អ្នក', departure: 'ចេញដំណើរ', seats: 'កៅអី', total: 'សរុប',
    bookingCode: 'លេខកូដកក់', viewTicket: 'មើលសំបុត្រ និងសកម្មភាព', passenger: 'អ្នកដំណើរ',
    accountDetails: 'ព័ត៌មានគណនី', fullName: 'ឈ្មោះពេញ', email: 'អ៊ីមែល',
    customerAccount: 'គណនីអតិថិជន', support: 'ត្រូវការជំនួយ?', contactSupport: 'ទាក់ទងជំនួយ BoSoNa',
    browseRoutes: 'មើលផ្លូវធ្វើដំណើរ', logout: 'ចាកចេញ', backToWebsite: '← ត្រឡប់ទៅគេហទំព័រ',
    search: 'ស្វែងរកដំណើរ ផ្លូវ ឬលេខកូដកក់…',
    searchLabel: 'ស្វែងរកការកក់តាមផ្លូវ ឬលេខកូដកក់', language: 'ជ្រើសរើសភាសា',
    switchEnglish: 'ប្តូរទៅភាសាអង់គ្លេស', switchKhmer: 'ប្តូរទៅភាសាខ្មែរ',
    changePhoto: 'ប្តូររូបភាពប្រវត្តិរូប', photoSaved: 'បានរក្សាទុករូបភាពក្នុងកម្មវិធីរុករកនេះ។',
    photoInvalid: 'សូមជ្រើសរើសរូបភាព JPG, PNG ឬ WebP។', photoTooLarge: 'សូមជ្រើសរើសរូបភាពតូចជាង 8 MB។',
    photoSaveFailed: 'មិនអាចរក្សាទុករូបភាពនេះបានទេ។ សូមសាកល្បងរូបភាពតូចជាងនេះ។',
    photoDialogTitle: 'កែរូបភាពប្រវត្តិរូប',
    photoDialogDescription: 'ជ្រើសរើសរូបភាពពីឧបករណ៍របស់អ្នក។ រូបភាពនឹងត្រូវកាត់ និងរក្សាទុកក្នុងកម្មវិធីរុករកនេះ។',
    choosePhoto: 'ជ្រើសរើសរូបភាព', removePhoto: 'លុបរូបភាព', cancelEdit: 'បោះបង់',
    photoRemoved: 'បានលុបរូបភាពប្រវត្តិរូប។',
    loading: 'កំពុងផ្ទុកការកក់របស់អ្នក…', bookingsError: 'មិនអាចផ្ទុកប្រវត្តិការកក់បានទេ។',
    retry: 'ព្យាយាមម្តងទៀត', error: 'កំហុស', confirmed: 'បានបញ្ជាក់', pending: 'កំពុងរង់ចាំ', cancelledStatus: 'បានលុបចោល',
    upcomingStatus: 'ខាងមុខ', completedStatus: 'បានបញ្ចប់', helpText: 'សម្រាប់ជំនួយការកក់ សូមផ្ញើសារមកយើង ហើយបញ្ចូលលេខកូដកក់ ប្រសិនបើមាន។'
  }
};

const CUSTOMER_CITIES_KM = {
  'Phnom Penh': 'ភ្នំពេញ', 'Siem Reap': 'សៀមរាប', Battambang: 'បាត់ដំបង',
  Sihanoukville: 'ព្រះសីហនុ', Kampot: 'កំពត', 'Kampong Cham': 'កំពង់ចាម'
};
let customerLanguage = getLanguage() === 'km' ? 'km' : 'en';
const customerText = key => CUSTOMER_TEXT[customerLanguage][key] || CUSTOMER_TEXT.en[key] || key;
const customerWelcomeText = name => customerText('welcome').replace(
  '{name}',
  String(name || '').trim() || (customerLanguage === 'km' ? 'អតិថិជន' : 'customer')
);
const cityName = name => customerLanguage === 'km' ? (CUSTOMER_CITIES_KM[name] || name) : name;
const tripDate = value => {
  const date = new Date(String(value).replace(' ', 'T'));
  if (!Number.isFinite(date.getTime())) return '—';
  return new Intl.DateTimeFormat(customerLanguage === 'km' ? 'km-KH' : 'en-GB', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'
  }).format(date);
};
const tripTime = value => {
  const date = new Date(String(value).replace(' ', 'T'));
  if (!Number.isFinite(date.getTime())) return '—';
  return new Intl.DateTimeFormat(customerLanguage === 'km' ? 'km-KH' : 'en', {
    hour: 'numeric', minute: '2-digit'
  }).format(date);
};
const translated = key => el('span', { 'data-customer-i18n': key }, customerText(key));
const translatedCity = name => el('span', { 'data-customer-city': name }, cityName(name));
const translatedDate = value => el('span', { 'data-customer-date': String(value) }, tripDate(value));

function showForm(mode) {
  const isLogin = mode === 'login';
  loginForm.hidden = !isLogin;
  registerForm.hidden = isLogin;
  loginTab.setAttribute('aria-selected', String(isLogin));
  registerTab.setAttribute('aria-selected', String(!isLogin));
}

function dashboardPath(user) {
  return user.role === 'company' || user.role === 'admin' ? user.role + '.html' : '';
}

function applyCustomerLanguage(language) {
  customerLanguage = language === 'km' ? 'km' : 'en';
  document.documentElement.lang = customerLanguage;
  document.body.dataset.language = customerLanguage;
  localStorage.setItem('bosona_language', customerLanguage);
  customerAccount.querySelectorAll('[data-customer-i18n]').forEach(node => {
    node.textContent = customerText(node.dataset.customerI18n);
  });
  customerAccount.querySelectorAll('[data-customer-welcome]').forEach(node => {
    node.textContent = customerWelcomeText(node.dataset.customerWelcome);
  });
  customerAccount.querySelectorAll('[data-customer-city]').forEach(node => {
    node.textContent = cityName(node.dataset.customerCity);
  });
  customerAccount.querySelectorAll('[data-customer-date]').forEach(node => {
    node.textContent = tripDate(node.dataset.customerDate);
  });
  customerAccount.querySelectorAll('[data-customer-status]').forEach(node => {
    node.textContent = customerText(node.dataset.customerStatus);
  });
  customerAccount.querySelectorAll('[data-language]').forEach(button => {
    const active = button.dataset.language === customerLanguage;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
    button.setAttribute('aria-label', customerText(button.dataset.language === 'km' ? 'switchKhmer' : 'switchEnglish'));
  });
  const search = customerAccount.querySelector('.admin-search input');
  if (search) {
    search.placeholder = customerText('search');
    search.setAttribute('aria-label', customerText('searchLabel'));
  }
  const languageGroup = customerAccount.querySelector('.admin-language-switch');
  if (languageGroup) languageGroup.setAttribute('aria-label', customerText('language'));
  const avatarButton = customerAccount.querySelector('.customer-avatar-button');
  if (avatarButton) {
    avatarButton.setAttribute('aria-label', customerText('changePhoto'));
    avatarButton.title = customerText('changePhoto');
  }
  const navigation = customerAccount.querySelector('.admin-feature-nav');
  if (navigation) navigation.setAttribute('aria-label', customerText('overview'));
  document.title = customerLanguage === 'km' ? 'ផ្ទាំងគ្រប់គ្រងអតិថិជន | BoSoNa' : 'Customer Dashboard | BoSoNa';
}

function initializeCustomerAvatar(user, initials, avatarButton, fileInput, status, dialog, dialogStatus, removeButton) {
  const storageKey = `bosona_customer_avatar_${user.id}`;
  const setStatus = key => {
    [status, dialogStatus].forEach(node => {
      if (key) {
        node.dataset.customerI18n = key;
        node.textContent = customerText(key);
      } else {
        delete node.dataset.customerI18n;
        node.textContent = '';
      }
    });
  };
  const setImage = image => {
    avatarButton.replaceChildren(el('img', { src: image, alt: '', width: 40, height: 40 }));
    removeButton.hidden = false;
  };
  try {
    const savedImage = localStorage.getItem(storageKey);
    if (savedImage) setImage(savedImage);
  } catch (error) {
    console.error('Unable to load the customer profile photo.', error);
    setStatus('photoSaveFailed');
  }

  avatarButton.addEventListener('click', () => dialog.showModal());
  dialog.querySelector('[data-customer-avatar-action="choose"]').addEventListener('click', () => fileInput.click());
  dialog.querySelector('[data-customer-avatar-action="cancel"]').addEventListener('click', () => dialog.close());
  removeButton.addEventListener('click', () => {
    try {
      localStorage.removeItem(storageKey);
      avatarButton.replaceChildren(initials);
      removeButton.hidden = true;
      setStatus('photoRemoved');
      dialog.close();
    } catch (error) {
      console.error('Unable to remove the customer profile photo.', error);
      setStatus('photoSaveFailed');
    }
  });
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files && fileInput.files[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setStatus('photoInvalid');
      fileInput.value = '';
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setStatus('photoTooLarge');
      fileInput.value = '';
      return;
    }
    try {
      const bitmap = await createImageBitmap(file);
      const canvas = document.createElement('canvas');
      const side = Math.min(bitmap.width, bitmap.height);
      canvas.width = 256;
      canvas.height = 256;
      canvas.getContext('2d').drawImage(
        bitmap,
        (bitmap.width - side) / 2,
        (bitmap.height - side) / 2,
        side,
        side,
        0,
        0,
        canvas.width,
        canvas.height
      );
      bitmap.close();
      const image = canvas.toDataURL('image/jpeg', 0.84);
      localStorage.setItem(storageKey, image);
      setImage(image);
      setStatus('photoSaved');
      dialog.close();
    } catch (error) {
      console.error('Unable to update the customer profile photo.', error);
      setStatus('photoSaveFailed');
    } finally {
      fileInput.value = '';
    }
  });
}

function metricCard(label, value, note, icon) {
  return el('article', { class: 'card overview-stat customer-stat' },
    el('div', { class: 'overview-stat-heading' },
      el('span', { class: 'overview-stat-label', 'data-customer-i18n': label }, customerText(label)),
      el('span', { class: 'overview-stat-icon', 'aria-hidden': 'true' }, icon)),
    el('strong', { class: 'overview-stat-value' }, String(value)),
    el('span', { class: 'overview-stat-note', 'data-customer-i18n': note }, customerText(note)));
}

function featureHeading(eyebrow, title, description, userName = '') {
  return el('header', { class: 'customer-feature-heading' },
    el('span', { class: 'overview-eyebrow', 'data-customer-i18n': eyebrow }, customerText(eyebrow)),
    el('h1', { 'data-customer-i18n': title }, customerText(title)),
    description === 'welcome'
      ? el('p', { 'data-customer-i18n': 'welcome', 'data-customer-welcome': userName }, customerWelcomeText(userName))
      : el('p', { 'data-customer-i18n': description }, customerText(description)));
}

function quickLink(href, icon, title, description) {
  return el('a', { class: 'customer-quick-link', href },
    el('span', { class: 'customer-quick-icon', 'aria-hidden': 'true' }, icon),
    el('span', {},
      el('strong', { 'data-customer-i18n': title }, customerText(title)),
      el('small', { 'data-customer-i18n': description }, customerText(description))),
    el('span', { class: 'company-quick-arrow', 'aria-hidden': 'true' }, '→'));
}

function panelHeading(eyebrow, title, count) {
  const headingContent = [];
  if (eyebrow) {
    headingContent.push(el('span', { class: 'overview-eyebrow', 'data-customer-i18n': eyebrow }, customerText(eyebrow)));
  }
  headingContent.push(el('h2', { 'data-customer-i18n': title }, customerText(title)));
  const parts = [el('div', {}, ...headingContent)];
  if (count !== undefined) {
    parts.push(el('span', { class: 'overview-panel-total' },
      count instanceof Node ? count : String(count)));
  }
  return el('div', { class: 'overview-panel-heading' },
    ...parts);
}

function bookingCategory(booking, now) {
  if (booking.status === 'cancelled') return 'cancelled';
  const departure = Date.parse(String(booking.departAt).replace(' ', 'T'));
  return Number.isFinite(departure) && departure >= now ? 'upcoming' : 'past';
}

function buildTripRow(booking, category, user) {
  const statusKey = booking.status === 'cancelled'
    ? 'cancelledStatus'
    : booking.status === 'pending' ? 'pending'
      : category === 'upcoming' ? 'upcomingStatus' : 'completedStatus';
  const details = el('details', { class: 'customer-ticket-details' },
    el('summary', { 'data-customer-i18n': 'viewTicket' }, customerText('viewTicket')),
    createTicketCard({ ...booking, name: user.name }, () => showCustomerTrips(user)));
  return el('article', {
    class: 'customer-trip-card customer-searchable-row',
    'data-trip-category': category
  },
  el('div', { class: 'customer-trip-main' },
    el('div', { class: 'customer-trip-route' }, translatedCity(booking.from), ' → ', translatedCity(booking.to)),
    el('div', { class: 'customer-trip-meta' },
      el('span', {}, translatedDate(booking.departAt), ' · ', tripTime(booking.departAt)),
      el('span', {}, `${customerText('bookingCode')}: ${booking.code}`))),
  el('div', { class: 'customer-trip-aside' },
    el('span', { class: `customer-trip-status customer-trip-status-${category}`, 'data-customer-status': statusKey }, customerText(statusKey)),
    el('strong', { class: 'customer-trip-price' }, money(booking.totalPrice)),
    el('span', { class: 'customer-trip-seats' },
      el('span', { 'data-customer-i18n': 'seats' }, customerText('seats')), ': ',
      (booking.seats || []).join(', ') || '—')),
  details);
}

function showDashboardError(error, user) {
  customerAccount.hidden = false;
  customerAccount.className = 'customer-dashboard-root customer-dashboard-error';
  document.body.classList.add('customer-dashboard-page');
  customerAccount.replaceChildren(
    el('section', { class: 'card customer-error-panel', role: 'alert' },
      el('h1', { 'data-customer-i18n': 'bookingsError' }, customerText('bookingsError')),
      el('p', {}, error.message),
      el('button', {
        class: 'btn btn-primary',
        type: 'button',
        'data-customer-i18n': 'retry',
        onclick: () => showCustomerTrips(user)
      }, customerText('retry'))));
  applyCustomerLanguage(customerLanguage);
}

async function showCustomerTrips(user) {
  customerAccount.hidden = false;
  customerAccount.className = 'customer-dashboard-root';
  customerAccount.replaceChildren(el('p', { class: 'card page-panel customer-loading loading-state', 'aria-busy': 'true' }, customerText('loading')));
  try {
    const bookings = await api('/api/bookings/my');
    const now = Date.now();
    const records = bookings.map(booking => ({
      booking,
      category: bookingCategory(booking, now)
    }));
    const upcoming = records
      .filter(record => record.category === 'upcoming')
      .sort((a, b) => Date.parse(String(a.booking.departAt).replace(' ', 'T')) -
        Date.parse(String(b.booking.departAt).replace(' ', 'T')));
    const pastCount = records.filter(record => record.category === 'past').length;
    const tripRows = records.map(record => buildTripRow(record.booking, record.category, user));
    let activeFilter = 'all';
    let searchQuery = '';

    const filters = el('div', { class: 'customer-trip-filters', role: 'group', 'aria-label': customerText('bookingHistory') });
    const filterKeys = ['all', 'upcoming', 'past', 'cancelled'];
    const filterButtons = filterKeys.map(key => {
      const count = key === 'all' ? records.length : records.filter(record => record.category === key).length;
      const button = el('button', {
        class: 'customer-trip-filter',
        type: 'button',
        'aria-pressed': String(key === activeFilter)
      },
      el('span', { 'data-customer-i18n': key }, customerText(key)),
      el('span', { class: 'customer-trip-filter-count' }, String(count)));
      button.addEventListener('click', () => {
        activeFilter = key;
        filterButtons.forEach((filterButton, index) => {
          filterButton.setAttribute('aria-pressed', String(filterKeys[index] === activeFilter));
        });
        updateTripRows();
      });
      return button;
    });
    filters.append(...filterButtons);

    const noTrips = el('p', {
      class: 'customer-empty',
      'data-customer-i18n': records.length ? 'noFilteredBookings' : 'noBookings',
      hidden: records.length > 0
    }, customerText(records.length ? 'noFilteredBookings' : 'noBookings'));
    const tripList = el('div', { class: 'customer-trip-list' }, ...tripRows);
    function updateTripRows() {
      let visible = 0;
      tripRows.forEach(row => {
        const categoryMatches = activeFilter === 'all' || row.dataset.tripCategory === activeFilter;
        const searchMatches = !searchQuery || row.textContent.toLocaleLowerCase().includes(searchQuery);
        row.hidden = !categoryMatches || !searchMatches;
        if (!row.hidden) visible++;
      });
      noTrips.hidden = visible > 0;
      noTrips.dataset.customerI18n = records.length ? 'noFilteredBookings' : 'noBookings';
      noTrips.textContent = customerText(noTrips.dataset.customerI18n);
    }

    const nextTripPanel = el('section', { class: 'overview-panel customer-panel' },
      panelHeading('tripActivity', 'nextTrip', upcoming[0] ? translatedDate(upcoming[0].booking.departAt) : undefined));
    if (upcoming[0]) {
      const booking = upcoming[0].booking;
      nextTripPanel.append(
        el('div', { class: 'customer-next-trip' },
          el('strong', { class: 'customer-next-route' }, translatedCity(booking.from), ' → ', translatedCity(booking.to)),
          el('span', { class: 'customer-next-date' }, translatedDate(booking.departAt), ' · ', tripTime(booking.departAt)),
          el('span', { class: 'customer-next-code' }, `${customerText('bookingCode')}: ${booking.code}`),
          el('a', { class: 'customer-next-link', href: '#trips', 'data-customer-i18n': 'viewTrips' }, customerText('viewTrips'))));
    } else {
      nextTripPanel.append(
        el('p', { class: 'customer-empty', 'data-customer-i18n': 'noUpcoming' }, customerText('noUpcoming')),
        el('a', { class: 'btn btn-primary customer-browse-button', href: pageHref('routes.html'), 'data-customer-i18n': 'browseRoutes' }, customerText('browseRoutes')));
    }

    const views = new Map([
      ['overview', el('section', { class: 'customer-feature-view customer-overview' },
        featureHeading('workspace', 'overviewTitle', 'welcome', user.name || ''),
        el('div', { class: 'overview-stats customer-stats' },
          metricCard('upcomingTrips', upcoming.length, 'upcomingTrips', '↗'),
          metricCard('totalBookings', bookings.length, 'bookingHistory', '▤'),
          metricCard('completedTrips', pastCount, 'completedTrips', '✓')),
        el('div', { class: 'customer-overview-grid' },
          nextTripPanel,
          el('section', { class: 'overview-panel customer-panel' },
            panelHeading(null, 'quickActions'),
            el('div', { class: 'customer-quick-links' },
              quickLink(pageHref('routes.html'), '⌕', 'bookTrip', 'bookTripDescription'),
              quickLink('#trips', '▤', 'tripHistory', 'tripHistoryDescription'),
              quickLink('#profile', '◎', 'profile', 'profileDescription')))))],
      ['trips', el('section', { class: 'customer-feature-view', hidden: true },
        featureHeading('tripActivity', 'myTrips', 'tripHistoryDescription'),
        el('section', { class: 'overview-panel customer-panel customer-bookings-panel' },
          panelHeading('bookingHistory', 'myTrips', bookings.length),
          filters,
          tripList,
          noTrips))],
      ['profile', el('section', { class: 'customer-feature-view', hidden: true },
        featureHeading('customerAccount', 'profile', 'profileDescription'),
        el('div', { class: 'customer-profile-grid' },
          el('section', { class: 'overview-panel customer-panel' },
            panelHeading('accountDetails', 'customerAccount'),
            el('dl', { class: 'customer-profile-details' },
              el('div', {}, el('dt', { 'data-customer-i18n': 'fullName' }, customerText('fullName')), el('dd', {}, user.name)),
              el('div', {}, el('dt', { 'data-customer-i18n': 'email' }, customerText('email')), el('dd', {}, user.email)))),
          el('section', { class: 'overview-panel customer-panel customer-support-panel' },
            panelHeading('support', 'contactSupport'),
            el('p', { 'data-customer-i18n': 'helpText' }, customerText('helpText')),
            el('a', { class: 'btn btn-primary', href: pageHref('contact.html'), 'data-customer-i18n': 'contactSupport' }, customerText('contactSupport'))))) ]
    ]);

    const navigationItems = [
      { id: 'overview', label: 'overview', group: 'workspace', icon: '▦' },
      { id: 'trips', label: 'myTrips', group: 'travel', icon: '▤' },
      { id: 'profile', label: 'profile', group: 'accountDetails', icon: '◎' }
    ];
    const navigationLinks = navigationItems.map(item => el('a', {
      href: `#${item.id}`,
      'data-customer-feature': item.id
    },
    el('span', { class: 'admin-feature-icon', 'aria-hidden': 'true' }, item.icon),
    el('span', { 'data-customer-i18n': item.label }, customerText(item.label))));
    const groupedNavigation = [];
    let lastGroup = '';
    navigationItems.forEach((item, index) => {
      if (item.group !== lastGroup) {
        lastGroup = item.group;
        groupedNavigation.push(el('div', { class: 'admin-nav-group', 'data-customer-i18n': item.group }, customerText(item.group)));
      }
      groupedNavigation.push(navigationLinks[index]);
    });

    const navigation = el('nav', { class: 'admin-feature-nav', 'aria-label': customerText('overview') }, ...groupedNavigation);
    const backLink = el('a', {
      class: 'btn btn-ghost admin-sidebar-back-link',
      href: pageHref('index.html'),
      'data-customer-i18n': 'backToWebsite'
    }, customerText('backToWebsite'));
    const sidebar = el('aside', { class: 'admin-sidebar customer-sidebar' }, backLink, navigation);

    const searchInput = el('input', {
      type: 'search',
      placeholder: customerText('search'),
      'aria-label': customerText('searchLabel')
    });
    searchInput.addEventListener('input', () => {
      searchQuery = searchInput.value.trim().toLocaleLowerCase();
      updateTripRows();
    });
    const languageButtons = [
      el('button', { class: 'admin-language-option', type: 'button', 'data-language': 'en', 'aria-pressed': 'false' }, 'EN'),
      el('button', { class: 'admin-language-option', type: 'button', 'data-language': 'km', 'aria-pressed': 'false' }, 'ខ្មែរ')
    ];
    const languageSwitch = el('div', { class: 'admin-language-switch', role: 'group', 'aria-label': customerText('language') }, ...languageButtons);
    languageButtons.forEach(button => button.addEventListener('click', () => applyCustomerLanguage(button.dataset.language)));
    const initials = user.name.trim().split(/\s+/).slice(0, 2).map(part => part.charAt(0)).join('').toLocaleUpperCase() || 'CU';
    const avatarButton = el('button', {
      id: 'customerAvatarButton',
      class: 'admin-avatar admin-avatar-button customer-avatar-button',
      type: 'button',
      'aria-label': customerText('changePhoto'),
      title: customerText('changePhoto')
    }, initials);
    const avatarInput = el('input', {
      id: 'customerAvatarInput',
      class: 'admin-avatar-input',
      type: 'file',
      accept: 'image/jpeg,image/png,image/webp',
      tabindex: '-1',
      'aria-hidden': 'true'
    });
    const avatarStatus = el('small', { class: 'admin-avatar-status', 'aria-live': 'polite' });
    const avatarDialogStatus = el('p', { class: 'admin-avatar-dialog-status', 'aria-live': 'polite' });
    const avatarRemoveButton = el('button', {
      class: 'admin-avatar-remove',
      type: 'button',
      'data-customer-avatar-action': 'remove',
      'data-customer-i18n': 'removePhoto',
      hidden: true
    }, customerText('removePhoto'));
    const avatarDialog = el('dialog', {
      id: 'customerAvatarDialog',
      class: 'admin-avatar-dialog',
      'aria-labelledby': 'customerAvatarDialogTitle'
    }, el('div', { class: 'admin-avatar-dialog-content' },
      el('h2', { id: 'customerAvatarDialogTitle', 'data-customer-i18n': 'photoDialogTitle' }, customerText('photoDialogTitle')),
      el('p', { 'data-customer-i18n': 'photoDialogDescription' }, customerText('photoDialogDescription')),
      avatarDialogStatus,
      el('div', { class: 'admin-avatar-dialog-actions' },
        el('button', {
          class: 'btn btn-primary',
          type: 'button',
          'data-customer-avatar-action': 'choose',
          'data-customer-i18n': 'choosePhoto'
        }, customerText('choosePhoto')),
        avatarRemoveButton,
        el('button', {
          class: 'admin-avatar-cancel',
          type: 'button',
          'data-customer-avatar-action': 'cancel',
          'data-customer-i18n': 'cancelEdit'
        }, customerText('cancelEdit')))));
    const logout = el('button', {
      class: 'admin-logout',
      type: 'button',
      'data-customer-i18n': 'logout',
      onclick: () => {
        clearSession();
        location.reload();
      }
    }, customerText('logout'));
    const topbar = el('div', { class: 'admin-topbar' },
      el('div', { class: 'admin-topbar-profile' },
        avatarButton,
        avatarInput,
        el('span', { class: 'admin-account-name' }, user.name,
          el('small', { 'data-customer-i18n': 'customerAccount' }, customerText('customerAccount')),
          avatarStatus)),
      el('label', { class: 'admin-search' }, searchInput),
      el('div', { class: 'admin-account' }, languageSwitch, logout));

    customerAccount.className = 'admin-shell customer-shell customer-dashboard-root';
    customerAccount.replaceChildren(
      sidebar,
      el('main', { class: 'admin-workspace customer-workspace' }, topbar, ...views.values()),
      avatarDialog
    );
    initializeCustomerAvatar(user, initials, avatarButton, avatarInput, avatarStatus, avatarDialog, avatarDialogStatus, avatarRemoveButton);
    document.body.classList.add('customer-dashboard-page');

    function activateView(viewId) {
      const activeId = views.has(viewId) ? viewId : 'overview';
      views.forEach((view, id) => { view.hidden = id !== activeId; });
      navigationLinks.forEach(link => {
        const active = link.dataset.customerFeature === activeId;
        link.classList.toggle('active', active);
        if (active) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      });
    }
    navigationLinks.forEach(link => link.addEventListener('click', event => {
      event.preventDefault();
      const viewId = link.dataset.customerFeature;
      if (location.hash !== `#${viewId}`) history.pushState(null, '', `#${viewId}`);
      activateView(viewId);
      window.scrollTo(0, 0);
    }));
    window.onpopstate = () => activateView(location.hash.slice(1));
    window.onhashchange = () => activateView(location.hash.slice(1));
    const initialView = views.has(location.hash.slice(1)) ? location.hash.slice(1) : 'overview';
    activateView(initialView);
    if (location.hash !== `#${initialView}`) history.replaceState(null, '', `#${initialView}`);
    applyCustomerLanguage(customerLanguage);
  } catch (error) {
    showDashboardError(error, user);
  }
}

async function handleAuthentication(form, endpoint, getPayload, errorSelector) {
  const error = $(errorSelector);
  error.textContent = '';
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    await detectLive();
    if (!state.live) throw new Error('The booking server is not connected. Please start the API and try again.');
    const result = await api(endpoint, { method: 'POST', body: JSON.stringify(getPayload()) });
    state.token = result.token;
    state.user = result.user;
    localStorage.setItem('bosona_token', state.token);
    await syncAccountNavigation();
    const destination = dashboardPath(result.user);
    if (destination) {
      location.href = destination;
      return;
    }
    message.textContent = 'You are signed in.';
    await showCustomerTrips(result.user);
  } catch (exception) {
    error.textContent = exception.message;
  } finally {
    button.disabled = false;
  }
}

loginTab.addEventListener('click', () => showForm('login'));
registerTab.addEventListener('click', () => {
  showForm('register');
  $('#registerName').focus({ preventScroll: true });
});

loginForm.addEventListener('submit', event => {
  event.preventDefault();
  handleAuthentication(event.currentTarget, '/api/auth/login', () => ({
    email: $('#loginEmail').value.trim(),
    password: $('#loginPassword').value
  }), '#loginError');
});

registerForm.addEventListener('submit', event => {
  event.preventDefault();
  handleAuthentication(event.currentTarget, '/api/auth/register', () => ({
    name: $('#registerName').value.trim(),
    email: $('#registerEmail').value.trim(),
    password: $('#registerPassword').value
  }), '#registerError');
});

async function initAccount() {
  const user = await syncAccountNavigation();
  if (user) {
    const destination = dashboardPath(user);
    if (destination) {
      location.replace(destination);
    } else {
      await showCustomerTrips(user);
    }
  } else if (!location.hash && window.scrollY === 0) {
    requestAnimationFrame(() => {
      if (location.hash || window.scrollY > 0) return;
      const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
      const shouldFocus = window.matchMedia('(pointer: fine)').matches && navigator.maxTouchPoints === 0;
      const focusLoginEmail = () => {
        $('#loginEmail').focus({ preventScroll: true });
      };
      if (shouldFocus && behavior === 'smooth' && 'onscrollend' in document) {
        document.addEventListener('scrollend', focusLoginEmail, { once: true });
      } else if (shouldFocus) {
        focusLoginEmail();
      }
      forms.scrollIntoView({ behavior, block: 'start' });
    });
  }
}

initAccount();
