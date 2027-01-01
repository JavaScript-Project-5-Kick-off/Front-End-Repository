import { $, api, clearSession, el, ensureSession, fmtDate, fmtTime, money, pageHref } from './shared.js';
import { markLayoutReady } from './layout.js';

const dashboard = $('#companyDashboard');
markLayoutReady();
const COMPANY_TEXT = {
  en: {
    companyWorkspace: 'Company workspace', companyDashboard: 'Company dashboard', goToAccount: 'Go to Account',
    nextUp: 'Next up', nextDeparture: 'Next departure', departs: 'Departs', arrives: 'Arrives',
    ticketPrice: 'Ticket price', manageSchedules: 'Manage schedules →', manageSchedulesTool: 'Manage schedules',
    noUpcoming: 'No upcoming departures are scheduled.',
    workspace: 'Workspace', companyTools: 'Company tools', manageBuses: 'Manage buses',
    viewVehicles: 'View vehicles and add a bus', manageSchedulesDescription: 'Create and review departures',
    viewBookings: 'View bookings', reviewBookings: 'Review passenger booking records',
    fleetBuses: 'Fleet buses', vehiclesRegistered: 'Vehicles registered', schedules: 'Schedules',
    scheduledDepartures: 'Scheduled departures', bookings: 'Bookings', bookingsForTrips: 'Bookings for your trips',
    companyOverview: 'Company overview', welcome: 'Welcome back, {name}. Review your fleet, schedules, and bookings.',
    fleetManagementDescription: 'Record and review the buses assigned to your company.',
    fleetManagement: 'Fleet management', myBuses: 'My buses', fleetRecords: 'Fleet records',
    registeredBuses: 'Registered buses', noBuses: 'No buses have been recorded yet.',
    addBus: 'Add a bus', addBusDescription: 'Enter the bus details to add it to your fleet.',
    busName: 'Bus name', plateNumber: 'Plate number', totalSeats: 'Total seats', busType: 'Bus type',
    standard: 'Standard', express: 'Express', vip: 'VIP', vipSleeper: 'VIP Sleeper',
    companyFleet: 'Company fleet', seats: 'seats', operations: 'Operations',
    scheduleDescription: 'Create departures and review the schedule information for your buses.',
    scheduleRecords: 'Schedule records', addSchedule: 'Add a schedule',
    chooseBusRoute: 'Choose a bus, route, exact departure time, and ticket price.',
    bus: 'Bus', route: 'Route', departure: 'Departure', price: 'Price',
    noBusBeforeSchedule: 'Add a bus before creating a schedule.', noRoutes: 'No routes are available yet.',
    recordedSchedules: 'Recorded schedules', noSchedules: 'No schedules have been recorded yet.',
    sales: 'Sales', salesRecords: 'Sales records', bookingsDescription: 'Review passenger and trip details for bookings made on your company routes.',
    bookingRecords: 'Booking records', companyBookings: 'Company bookings', noBookings: 'No bookings have been recorded yet.',
    bookingHistory: 'Booking history', allBookings: 'All bookings', upcomingBookings: 'Upcoming',
    pastBookings: 'Past trips', cancelledBookings: 'Cancelled', bookedAt: 'Booked',
    seatsBooked: 'Seats', noMatchingBookings: 'No bookings match this filter.',
    customerBookingsNote: 'Bookings are created by customers and appear here automatically.',
    companyAccount: 'Company account', loading: 'Loading company dashboard…', search: 'Search buses, schedules, bookings…',
    searchLabel: 'Search buses, schedules, and bookings', logout: 'Log out',
    backToWebsite: '← Back to website', language: 'Choose language',
    switchEnglish: 'Switch to English', switchKhmer: 'Switch to Khmer',
    changePhoto: 'Change profile photo', photoSaved: 'Profile photo saved in this browser.',
    photoInvalid: 'Choose a JPG, PNG, or WebP image.', photoTooLarge: 'Choose an image smaller than 8 MB.',
    photoSaveFailed: 'Could not save this image. Try a smaller photo.',
    photoDialogTitle: 'Edit profile photo',
    photoDialogDescription: 'Choose a photo from your device. It will be cropped and saved in this browser.',
    choosePhoto: 'Choose photo', removePhoto: 'Remove photo', cancelEdit: 'Cancel',
    photoRemoved: 'Profile photo removed.',
    accountRequired: 'Log in with a bus company account to view this dashboard.',
    companyOnly: 'This page is available to bus company accounts.',
    confirmed: 'Confirmed', pending: 'Pending', cancelled: 'Cancelled'
  },
  km: {
    companyWorkspace: 'កន្លែងធ្វើការរបស់ក្រុមហ៊ុន', companyDashboard: 'ផ្ទាំងគ្រប់គ្រងក្រុមហ៊ុន', goToAccount: 'ទៅកាន់គណនី',
    nextUp: 'បន្ទាប់', nextDeparture: 'ការចេញដំណើរបន្ទាប់', departs: 'ចេញដំណើរ', arrives: 'មកដល់',
    ticketPrice: 'តម្លៃសំបុត្រ', manageSchedules: 'គ្រប់គ្រងកាលវិភាគ →', manageSchedulesTool: 'គ្រប់គ្រងកាលវិភាគ',
    noUpcoming: 'មិនទាន់មានការចេញដំណើរនាពេលខាងមុខទេ។',
    workspace: 'កន្លែងធ្វើការ', companyTools: 'ឧបករណ៍ក្រុមហ៊ុន', manageBuses: 'គ្រប់គ្រងឡានក្រុង',
    viewVehicles: 'មើលយានយន្ត និងបន្ថែមឡានក្រុង', manageSchedulesDescription: 'បង្កើត និងពិនិត្យការចេញដំណើរ',
    viewBookings: 'មើលការកក់', reviewBookings: 'ពិនិត្យព័ត៌មានការកក់របស់អ្នកដំណើរ',
    fleetBuses: 'ឡានក្រុងក្នុងកងយានយន្ត', vehiclesRegistered: 'យានយន្តដែលបានចុះបញ្ជី', schedules: 'កាលវិភាគ',
    scheduledDepartures: 'ការចេញដំណើរតាមកាលវិភាគ', bookings: 'ការកក់', bookingsForTrips: 'ការកក់សម្រាប់ការធ្វើដំណើររបស់អ្នក',
    companyOverview: 'ទិដ្ឋភាពទូទៅរបស់ក្រុមហ៊ុន', welcome: 'សូមស្វាគមន៍មកវិញ {name}។ ពិនិត្យមើលឡានក្រុង កាលវិភាគ និងការកក់របស់អ្នក។',
    fleetManagementDescription: 'កត់ត្រា និងពិនិត្យឡានក្រុងដែលបានចាត់តាំងឱ្យក្រុមហ៊ុនរបស់អ្នក។',
    fleetManagement: 'ការគ្រប់គ្រងកងយានយន្ត', myBuses: 'ឡានក្រុងរបស់ខ្ញុំ', fleetRecords: 'កំណត់ត្រាយានយន្ត',
    registeredBuses: 'ឡានក្រុងដែលបានចុះបញ្ជី', noBuses: 'មិនទាន់មានឡានក្រុងត្រូវបានកត់ត្រាទេ។',
    addBus: 'បន្ថែមឡានក្រុង', addBusDescription: 'បញ្ចូលព័ត៌មានឡានក្រុង ដើម្បីបន្ថែមទៅក្នុងកងយានយន្ត។',
    busName: 'ឈ្មោះឡានក្រុង', plateNumber: 'ផ្លាកលេខ', totalSeats: 'ចំនួនកៅអី', busType: 'ប្រភេទឡានក្រុង',
    standard: 'ធម្មតា', express: 'ល្បឿនលឿន', vip: 'VIP', vipSleeper: 'VIP គ្រែគេង',
    companyFleet: 'កងយានយន្តក្រុមហ៊ុន', seats: 'កៅអី', operations: 'ប្រតិបត្តិការ',
    scheduleDescription: 'បង្កើតការចេញដំណើរ និងពិនិត្យព័ត៌មានកាលវិភាគរបស់ឡានក្រុង។',
    scheduleRecords: 'កំណត់ត្រាកាលវិភាគ', addSchedule: 'បន្ថែមកាលវិភាគ',
    chooseBusRoute: 'ជ្រើសរើសឡានក្រុង ផ្លូវ ពេលចេញដំណើរជាក់លាក់ និងតម្លៃសំបុត្រ។',
    bus: 'ឡានក្រុង', route: 'ផ្លូវ', departure: 'ពេលចេញដំណើរ', price: 'តម្លៃ',
    noBusBeforeSchedule: 'សូមបន្ថែមឡានក្រុង មុនពេលបង្កើតកាលវិភាគ។', noRoutes: 'មិនទាន់មានផ្លូវទេ។',
    recordedSchedules: 'កាលវិភាគដែលបានកត់ត្រា', noSchedules: 'មិនទាន់មានកាលវិភាគត្រូវបានកត់ត្រាទេ។',
    sales: 'ការលក់', salesRecords: 'កំណត់ត្រាការលក់', bookingsDescription: 'ពិនិត្យព័ត៌មានអ្នកដំណើរ និងការធ្វើដំណើរដែលបានកក់តាមផ្លូវរបស់ក្រុមហ៊ុន។',
    bookingRecords: 'កំណត់ត្រាការកក់', companyBookings: 'ការកក់របស់ក្រុមហ៊ុន', noBookings: 'មិនទាន់មានការកក់ត្រូវបានកត់ត្រាទេ។',
    bookingHistory: 'ប្រវត្តិការកក់', allBookings: 'ការកក់ទាំងអស់', upcomingBookings: 'ការធ្វើដំណើរខាងមុខ',
    pastBookings: 'ការធ្វើដំណើរមុន', cancelledBookings: 'បានលុបចោល', bookedAt: 'បានកក់',
    seatsBooked: 'កៅអី', noMatchingBookings: 'មិនមានការកក់ដែលត្រូវនឹងតម្រងនេះទេ។',
    customerBookingsNote: 'ការកក់ត្រូវបានបង្កើតដោយអតិថិជន ហើយនឹងបង្ហាញនៅទីនេះដោយស្វ័យប្រវត្តិ។',
    companyAccount: 'គណនីក្រុមហ៊ុន', loading: 'កំពុងផ្ទុកផ្ទាំងគ្រប់គ្រងក្រុមហ៊ុន…', search: 'ស្វែងរកឡានក្រុង កាលវិភាគ និងការកក់…',
    searchLabel: 'ស្វែងរកឡានក្រុង កាលវិភាគ និងការកក់', logout: 'ចាកចេញ',
    backToWebsite: '← ត្រឡប់ទៅគេហទំព័រ', language: 'ជ្រើសរើសភាសា',
    switchEnglish: 'ប្តូរទៅភាសាអង់គ្លេស', switchKhmer: 'ប្តូរទៅភាសាខ្មែរ',
    changePhoto: 'ប្តូររូបភាពប្រវត្តិរូប', photoSaved: 'បានរក្សាទុករូបភាពក្នុងកម្មវិធីរុករកនេះ។',
    photoInvalid: 'សូមជ្រើសរើសរូបភាព JPG, PNG ឬ WebP។', photoTooLarge: 'សូមជ្រើសរើសរូបភាពតូចជាង 8 MB។',
    photoSaveFailed: 'មិនអាចរក្សាទុករូបភាពនេះបានទេ។ សូមសាកល្បងរូបភាពតូចជាងនេះ។',
    photoDialogTitle: 'កែរូបភាពប្រវត្តិរូប',
    photoDialogDescription: 'ជ្រើសរើសរូបភាពពីឧបករណ៍របស់អ្នក។ រូបភាពនឹងត្រូវកាត់ និងរក្សាទុកក្នុងកម្មវិធីរុករកនេះ។',
    choosePhoto: 'ជ្រើសរើសរូបភាព', removePhoto: 'លុបរូបភាព', cancelEdit: 'បោះបង់',
    photoRemoved: 'បានលុបរូបភាពប្រវត្តិរូប។',
    accountRequired: 'សូមចូលគណនីក្រុមហ៊ុនឡានក្រុង ដើម្បីមើលផ្ទាំងគ្រប់គ្រងនេះ។',
    companyOnly: 'ទំព័រនេះសម្រាប់តែគណនីក្រុមហ៊ុនឡានក្រុងប៉ុណ្ណោះ។',
    confirmed: 'បានបញ្ជាក់', pending: 'កំពុងរង់ចាំ', cancelled: 'បានលុបចោល'
  }
};
let companyLanguage = localStorage.getItem('bosona_language') === 'km' ? 'km' : 'en';
const companyText = key => COMPANY_TEXT[companyLanguage][key] || COMPANY_TEXT.en[key] || key;
const translatedText = key => el('span', { 'data-company-i18n': key }, companyText(key));
const companyField = (key, control) => el('label', {}, translatedText(key), control);
const COMPANY_CITIES_KM = {
  'Phnom Penh': 'ភ្នំពេញ', 'Siem Reap': 'សៀមរាប', Battambang: 'បាត់ដំបង',
  Sihanoukville: 'ព្រះសីហនុ', Kampot: 'កំពត', 'Kampong Cham': 'កំពង់ចាម'
};
const localizedCity = name => companyLanguage === 'km' ? (COMPANY_CITIES_KM[name] || name) : name;
const cityText = name => el('span', { 'data-company-city': name }, localizedCity(name));
const KHMER_WEEKDAYS = ['អាទិត្យ', 'ចន្ទ', 'អង្គារ', 'ពុធ', 'ព្រហស្បតិ៍', 'សុក្រ', 'សៅរ៍'];
const KHMER_MONTHS = ['មករា', 'កុម្ភៈ', 'មីនា', 'មេសា', 'ឧសភា', 'មិថុនា', 'កក្កដា', 'សីហា', 'កញ្ញា', 'តុលា', 'វិច្ឆិកា', 'ធ្នូ'];
const khmerDigits = value => String(value).replace(/\d/g, digit => '០១២៣៤៥៦៧៨៩'[Number(digit)]);
const formattedDate = value => {
  const date = new Date(String(value).replace(' ', 'T'));
  if (!Number.isFinite(date.getTime())) return '—';
  if (companyLanguage === 'km') {
    return `${KHMER_WEEKDAYS[date.getDay()]}, ${khmerDigits(date.getDate())} ${KHMER_MONTHS[date.getMonth()]} ${khmerDigits(date.getFullYear())}`;
  }
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'
  }).format(date);
};
const dateText = value => el('span', { 'data-company-date': String(value) }, formattedDate(value));

function applyCompanyLanguage(language) {
  companyLanguage = language === 'km' ? 'km' : 'en';
  document.documentElement.lang = companyLanguage;
  document.body.dataset.language = companyLanguage;
  localStorage.setItem('bosona_language', companyLanguage);
  dashboard.querySelectorAll('[data-company-i18n]').forEach(node => {
    node.textContent = companyText(node.dataset.companyI18n);
  });
  dashboard.querySelectorAll('[data-company-date]').forEach(node => {
    node.textContent = formattedDate(node.dataset.companyDate);
  });
  dashboard.querySelectorAll('[data-company-placeholder]').forEach(node => {
    node.placeholder = companyText(node.dataset.companyPlaceholder);
  });
  dashboard.querySelectorAll('[data-company-city]').forEach(node => {
    node.textContent = localizedCity(node.dataset.companyCity);
  });
  dashboard.querySelectorAll('[data-company-bus-type]').forEach(node => {
    const key = ({ Standard: 'standard', Express: 'express', VIP: 'vip', 'VIP Sleeper': 'vipSleeper' })[node.dataset.companyBusType];
    node.textContent = key ? companyText(key) : node.dataset.companyBusType;
  });
  dashboard.querySelectorAll('[data-company-route-option]').forEach(node => {
    node.textContent = `${localizedCity(node.dataset.companyOrigin)} → ${localizedCity(node.dataset.companyDestination)}`;
  });
  dashboard.querySelectorAll('[data-company-status]').forEach(node => {
    const status = node.dataset.companyStatus.toLocaleLowerCase();
    node.textContent = COMPANY_TEXT[companyLanguage][status] || node.dataset.companyStatus;
  });
  dashboard.querySelectorAll('[data-company-welcome]').forEach(node => {
    node.textContent = companyText('welcome').replace('{name}', node.dataset.companyWelcome);
  });
  dashboard.querySelectorAll('[data-language]').forEach(button => {
    const active = button.dataset.language === companyLanguage;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
    button.setAttribute('aria-label', companyText(button.dataset.language === 'km' ? 'switchKhmer' : 'switchEnglish'));
  });
  const languageGroup = dashboard.querySelector('.admin-language-switch');
  if (languageGroup) languageGroup.setAttribute('aria-label', companyText('language'));
  const avatarButton = dashboard.querySelector('.company-avatar-button');
  if (avatarButton) {
    avatarButton.setAttribute('aria-label', companyText('changePhoto'));
    avatarButton.title = companyText('changePhoto');
  }
  const bookingFilterGroup = dashboard.querySelector('.company-booking-filters');
  if (bookingFilterGroup) bookingFilterGroup.setAttribute('aria-label', companyText('bookingHistory'));
  const navigation = dashboard.querySelector('.admin-feature-nav');
  if (navigation) navigation.setAttribute('aria-label', companyText('companyDashboard'));
  const search = dashboard.querySelector('.admin-search input');
  if (search) {
    search.placeholder = companyText('search');
    search.setAttribute('aria-label', companyText('searchLabel'));
  }
  document.title = companyLanguage === 'km' ? 'ផ្ទាំងគ្រប់គ្រងក្រុមហ៊ុន | BoSoNa' : 'Company Dashboard | BoSoNa';
  document.dispatchEvent(new CustomEvent('languagechange', { detail: { language: companyLanguage } }));
}

function initializeCompanyAvatar(user, initials, avatarButton, fileInput, status, dialog, dialogStatus, removeButton) {
  const storageKey = `bosona_company_avatar_${user.id}`;
  const setStatus = key => {
    [status, dialogStatus].forEach(node => {
      if (key) {
        node.dataset.companyI18n = key;
        node.textContent = companyText(key);
      } else {
        delete node.dataset.companyI18n;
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
    console.error('Unable to load the company profile photo.', error);
    setStatus('photoSaveFailed');
  }

  avatarButton.addEventListener('click', () => dialog.showModal());
  dialog.querySelector('[data-company-avatar-action="choose"]').addEventListener('click', () => fileInput.click());
  dialog.querySelector('[data-company-avatar-action="cancel"]').addEventListener('click', () => dialog.close());
  removeButton.addEventListener('click', () => {
    try {
      localStorage.removeItem(storageKey);
      avatarButton.replaceChildren(initials);
      removeButton.hidden = true;
      setStatus('photoRemoved');
      dialog.close();
    } catch (error) {
      console.error('Unable to remove the company profile photo.', error);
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
      console.error('Unable to update the company profile photo.', error);
      setStatus('photoSaveFailed');
    } finally {
      fileInput.value = '';
    }
  });
}

window.addEventListener('pageshow', event => {
  if (event.persisted && !localStorage.getItem('bosona_token')) location.replace(pageHref('account.html'));
});

function showMessage(messageKey) {
  dashboard.className = 'company-auth-gate';
  dashboard.replaceChildren(el('section', { class: 'card company-auth-card' },
    el('span', { class: 'overview-eyebrow', 'data-company-i18n': 'companyWorkspace' }, companyText('companyWorkspace')),
    el('h1', { 'data-company-i18n': 'companyDashboard' }, companyText('companyDashboard')),
    el('p', { 'data-company-i18n': messageKey }, companyText(messageKey)),
    el('a', { class: 'btn btn-primary', href: pageHref('account.html'), 'data-company-i18n': 'goToAccount' }, companyText('goToAccount'))));
  applyCompanyLanguage(companyLanguage);
}

function panelHeading(eyebrow, title, detail) {
  const children = [
    el('div', {},
      el('span', { class: 'overview-eyebrow', 'data-company-i18n': eyebrow }, companyText(eyebrow)),
      el('h2', { 'data-company-i18n': title }, companyText(title)))
  ];
  if (detail !== undefined) children.push(el('span', { class: 'overview-panel-total' }, detail instanceof Node ? detail : String(detail)));
  return el('div', { class: 'overview-panel-heading' }, ...children);
}

function recordPanel(eyebrow, title, rows, emptyMessage) {
  return el('section', { class: 'overview-panel company-panel' },
    panelHeading(eyebrow, title, rows.length),
    rows.length
      ? el('div', { class: 'company-record-list' }, ...rows)
      : el('p', { class: 'company-empty', 'data-company-i18n': emptyMessage }, companyText(emptyMessage)));
}

function featureHeading(eyebrow, title, description, userName) {
  const descriptionElement = description === 'welcome'
    ? el('p', { 'data-company-welcome': userName }, companyText('welcome').replace('{name}', userName))
    : el('p', { 'data-company-i18n': description }, companyText(description));
  return el('header', { class: 'company-feature-heading' },
    el('span', { class: 'overview-eyebrow', 'data-company-i18n': eyebrow }, companyText(eyebrow)),
    el('h1', { 'data-company-i18n': title }, companyText(title)),
    descriptionElement);
}

function featureShortcut(id, icon, title, description) {
  return el('a', { class: 'company-quick-link', href: `#${id}` },
    el('span', { class: 'company-quick-icon', 'aria-hidden': 'true' }, icon),
    el('span', {},
      el('strong', { 'data-company-i18n': title }, companyText(title)),
      el('small', { 'data-company-i18n': description }, companyText(description))),
    el('span', { class: 'company-quick-arrow', 'aria-hidden': 'true' }, '→'));
}

function companyStat(label, value, note, icon) {
  return el('article', { class: 'card overview-stat company-stat' },
    el('div', { class: 'overview-stat-heading' },
      el('span', { class: 'overview-stat-label', 'data-company-i18n': label }, companyText(label)),
      el('span', { class: 'overview-stat-icon', 'aria-hidden': 'true' }, icon)),
    el('strong', { class: 'overview-stat-value' }, String(value)),
    el('span', { class: 'overview-stat-note', 'data-company-i18n': note }, companyText(note)));
}

function nextDeparturePanel(schedule) {
  return el('section', { class: 'overview-panel company-panel company-next-panel' },
    panelHeading('nextUp', 'nextDeparture', schedule ? dateText(schedule.departAt) : '—'),
    schedule
      ? el('div', { class: 'company-next-content' },
        el('strong', { class: 'company-next-route' }, cityText(schedule.origin), ' → ', cityText(schedule.destination)),
        el('span', { class: 'company-next-bus' }, schedule.busName),
        el('div', { class: 'company-next-times' },
          el('div', {},
            el('small', { 'data-company-i18n': 'departs' }, companyText('departs')),
            el('strong', {}, fmtTime(schedule.departAt))),
          el('div', {},
            el('small', { 'data-company-i18n': 'arrives' }, companyText('arrives')),
            el('strong', {}, fmtTime(schedule.arriveAt))),
          el('div', {},
            el('small', { 'data-company-i18n': 'ticketPrice' }, companyText('ticketPrice')),
            el('strong', {}, money(schedule.price)))),
        el('a', { class: 'company-next-link', href: '#schedules', 'data-company-i18n': 'manageSchedules' }, companyText('manageSchedules')))
      : el('p', { class: 'company-empty', 'data-company-i18n': 'noUpcoming' }, companyText('noUpcoming')));
}

async function loadDashboard(user) {
  dashboard.replaceChildren(el('p', { class: 'card page-panel loading-state', 'aria-busy': 'true', 'data-company-i18n': 'loading' }, companyText('loading')));
  try {
    const [buses, routes, schedules, bookings] = await Promise.all([
      api('/api/buses'),
      api('/api/routes'),
      api('/api/schedules'),
      api('/api/company/bookings')
    ]);

    const companyBuses = buses.filter(bus => bus.id != null);
    const companySchedules = schedules;
    const now = Date.now();
    const nextDeparture = companySchedules
      .filter(schedule => {
        const departure = Date.parse(String(schedule.departAt).replace(' ', 'T'));
        return Number.isFinite(departure) && departure >= now;
      })
      .sort((a, b) => Date.parse(String(a.departAt).replace(' ', 'T')) - Date.parse(String(b.departAt).replace(' ', 'T')))[0];
    const busRows = companyBuses.map(bus => el('article', { class: 'company-data-row company-searchable-row' },
      el('div', {},
        el('strong', {}, bus.name),
        el('span', { class: 'company-data-meta' },
          bus.plateNumber, ' · ',
          el('span', { 'data-company-bus-type': bus.busType }, bus.busType),
          ' · ', String(bus.totalSeats), ' ',
          el('span', { 'data-company-i18n': 'seats' }, companyText('seats')))),
      bus.company
        ? el('span', { class: 'company-data-value' }, bus.company)
        : el('span', { class: 'company-data-value', 'data-company-i18n': 'companyFleet' }, companyText('companyFleet'))));
    const busName = el('input', {
      required: true, maxlength: 100, placeholder: companyText('busName'), 'data-company-placeholder': 'busName'
    });
    const plate = el('input', {
      required: true, maxlength: 30, placeholder: companyText('plateNumber'), 'data-company-placeholder': 'plateNumber'
    });
    const seats = el('input', { type: 'number', min: '10', max: '60', value: '32', required: true });
    const busType = el('select', {},
      ...['Standard', 'Express', 'VIP', 'VIP Sleeper'].map(type => {
        const key = ({ Standard: 'standard', Express: 'express', VIP: 'vip', 'VIP Sleeper': 'vipSleeper' })[type];
        return el('option', { value: type, 'data-company-i18n': key }, companyText(key));
      }));
    const busError = el('p', { class: 'err company-form-error', role: 'alert' });
    const busForm = el('form', { class: 'company-form' },
      companyField('busName', busName),
      companyField('plateNumber', plate),
      companyField('totalSeats', seats),
      companyField('busType', busType),
      busError,
      el('button', { class: 'btn btn-primary', type: 'submit', 'data-company-i18n': 'addBus' }, companyText('addBus')));
    busForm.addEventListener('submit', async event => {
      event.preventDefault();
      busError.textContent = '';
      try {
        await api('/api/buses', {
          method: 'POST',
          body: JSON.stringify({
            name: busName.value.trim(),
            plateNumber: plate.value.trim(),
            busType: busType.value,
            totalSeats: Number(seats.value)
          })
        });
        await loadDashboard(user);
      } catch (error) {
        busError.textContent = error.message;
      }
    });

    const scheduleError = el('p', { class: 'err company-form-error', role: 'alert' });
    let scheduleForm;
    if (routes.length && companyBuses.length) {
      const busSelect = el('select', {}, ...companyBuses.map(bus => el('option', { value: bus.id }, bus.name)));
      const routeSelect = el('select', {}, ...routes.map(route => el('option', {
        value: route.id,
        'data-company-route-option': '',
        'data-company-origin': route.origin,
        'data-company-destination': route.destination
      }, `${localizedCity(route.origin)} → ${localizedCity(route.destination)}`)));
      const departure = el('input', { type: 'datetime-local', required: true });
      const price = el('input', { type: 'number', min: '1', step: '0.01', value: '12', required: true });
      scheduleForm = el('form', { class: 'company-form' },
        companyField('bus', busSelect),
        companyField('route', routeSelect),
        companyField('departure', departure),
        companyField('price', price),
        scheduleError,
        el('button', { class: 'btn btn-primary', type: 'submit', 'data-company-i18n': 'addSchedule' }, companyText('addSchedule')));
      scheduleForm.addEventListener('submit', async event => {
        event.preventDefault();
        scheduleError.textContent = '';
        const submit = scheduleForm.querySelector('button[type="submit"]');
        submit.disabled = true;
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
          await loadDashboard(user);
        } catch (error) {
          scheduleError.textContent = error.message;
          submit.disabled = false;
        }
      });
    } else {
      const emptyKey = routes.length ? 'noBusBeforeSchedule' : 'noRoutes';
      scheduleForm = el('p', { class: 'company-empty', 'data-company-i18n': emptyKey }, companyText(emptyKey));
    }

    const scheduleRows = companySchedules.map(schedule => el('article', { class: 'company-data-row company-searchable-row' },
      el('div', {},
        el('strong', {}, cityText(schedule.origin), ' → ', cityText(schedule.destination)),
        el('span', { class: 'company-data-meta' }, schedule.busName, ' · ', dateText(schedule.departAt),
          ' · ', fmtTime(schedule.departAt), '–', fmtTime(schedule.arriveAt))),
      el('span', { class: 'company-data-value' }, money(schedule.price))));
    const bookingRows = bookings.map(booking => {
      const departure = Date.parse(String(booking.departAt).replace(' ', 'T'));
      const category = booking.status === 'cancelled'
        ? 'cancelled'
        : Number.isFinite(departure) && departure >= now ? 'upcoming' : 'past';
      return el('article', {
        class: 'company-data-row company-searchable-row',
        'data-booking-category': category
      },
      el('div', {},
        el('strong', {}, `${booking.code} · ${booking.passenger}`),
        el('span', { class: 'company-data-meta' }, cityText(booking.origin), ' → ', cityText(booking.destination),
          ' · ', dateText(booking.departAt), ' · ', fmtTime(booking.departAt), ' · ', booking.phone),
        el('span', { class: 'company-data-meta' },
          el('span', { 'data-company-i18n': 'seatsBooked' }, companyText('seatsBooked')), ': ',
          booking.seats || '—', ' · ',
          el('span', { 'data-company-i18n': 'bookedAt' }, companyText('bookedAt')), ' ',
          dateText(booking.createdAt))),
      el('div', { class: 'company-booking-details' },
        el('strong', { class: 'company-data-value' }, money(booking.totalPrice)),
        el('span', { class: 'company-status', 'data-company-status': booking.status }, booking.status)));
    });
    const bookingFilterKeys = ['allBookings', 'upcomingBookings', 'pastBookings', 'cancelledBookings'];
    const bookingCategories = ['all', 'upcoming', 'past', 'cancelled'];
    const bookingList = el('div', { class: 'company-record-list company-booking-list' }, ...bookingRows);
    let bookingSearchQuery = '';
    const bookingEmpty = el('p', {
      class: 'company-empty',
      'data-company-i18n': bookings.length ? 'noMatchingBookings' : 'noBookings',
      hidden: bookings.length > 0
    }, companyText(bookings.length ? 'noMatchingBookings' : 'noBookings'));
    const bookingFilters = el('div', { class: 'company-booking-filters', role: 'group', 'aria-label': companyText('bookingHistory') });
    let activeBookingFilter = 'all';
    const filterButtons = bookingCategories.map((category, index) => {
      const count = category === 'all'
        ? bookings.length
        : bookings.filter(booking => {
          const departure = Date.parse(String(booking.departAt).replace(' ', 'T'));
          const bookingCategory = booking.status === 'cancelled'
            ? 'cancelled'
            : Number.isFinite(departure) && departure >= now ? 'upcoming' : 'past';
          return bookingCategory === category;
        }).length;
      const button = el('button', {
        class: 'company-booking-filter',
        type: 'button',
        'aria-pressed': String(category === activeBookingFilter)
      },
      el('span', { 'data-company-i18n': bookingFilterKeys[index] }, companyText(bookingFilterKeys[index])),
      el('span', { class: 'company-booking-filter-count' }, String(count)));
      button.addEventListener('click', () => {
        activeBookingFilter = category;
        filterButtons.forEach((filterButton, filterIndex) => {
          filterButton.setAttribute('aria-pressed', String(bookingCategories[filterIndex] === activeBookingFilter));
        });
        let visibleCount = 0;
        bookingRows.forEach(row => {
          const matchesCategory = category === 'all' || row.dataset.bookingCategory === category;
          const matchesSearch = !bookingSearchQuery || row.textContent.toLocaleLowerCase().includes(bookingSearchQuery);
          const visible = matchesCategory && matchesSearch;
          row.hidden = !visible;
          if (visible) visibleCount++;
        });
        bookingEmpty.hidden = visibleCount > 0;
        bookingEmpty.dataset.companyI18n = bookings.length ? 'noMatchingBookings' : 'noBookings';
        bookingEmpty.textContent = companyText(bookingEmpty.dataset.companyI18n);
      });
      return button;
    });
    bookingFilters.append(...filterButtons);
    const bookingPanel = el('section', { class: 'overview-panel company-panel company-booking-panel' },
      panelHeading('bookingRecords', 'bookingHistory', bookingRows.length),
      bookingFilters,
      bookingList,
      bookingEmpty);

    const views = new Map([
      ['overview', el('section', { id: 'companyViewOverview', class: 'company-feature-view company-overview' },
        featureHeading('companyWorkspace', 'companyOverview', 'welcome', user.name),
        el('div', { class: 'overview-stats company-stats' },
          companyStat('fleetBuses', companyBuses.length, 'vehiclesRegistered', '▰'),
          companyStat('schedules', companySchedules.length, 'scheduledDepartures', '↔'),
          companyStat('bookings', bookings.length, 'bookingsForTrips', '▤')),
        el('div', { class: 'company-overview-grid' },
          nextDeparturePanel(nextDeparture),
          el('section', { class: 'overview-panel company-panel company-quick-panel' },
            panelHeading('workspace', 'companyTools'),
            el('div', { class: 'company-quick-links' },
              featureShortcut('buses', '▰', 'manageBuses', 'viewVehicles'),
              featureShortcut('schedules', '↔', 'manageSchedulesTool', 'manageSchedulesDescription'),
              featureShortcut('bookings', '▤', 'viewBookings', 'reviewBookings')))))],
      ['buses', el('section', { id: 'companyViewBuses', class: 'company-feature-view', hidden: true },
        featureHeading('fleetManagement', 'myBuses', 'fleetManagementDescription'),
        el('div', { class: 'company-dashboard-grid' },
          recordPanel('fleetRecords', 'registeredBuses', busRows, 'noBuses'),
          el('section', { class: 'overview-panel company-panel' },
            panelHeading('fleetRecords', 'addBus'),
            el('p', { class: 'company-panel-description', 'data-company-i18n': 'addBusDescription' }, companyText('addBusDescription')),
            busForm)))],
      ['schedules', el('section', { id: 'companyViewSchedules', class: 'company-feature-view', hidden: true },
        featureHeading('operations', 'schedules', 'scheduleDescription'),
        el('div', { class: 'company-dashboard-grid' },
          el('section', { class: 'overview-panel company-panel' },
            panelHeading('scheduleRecords', 'addSchedule'),
            el('p', { class: 'company-panel-description', 'data-company-i18n': 'chooseBusRoute' }, companyText('chooseBusRoute')),
            scheduleForm),
          recordPanel('scheduleRecords', 'recordedSchedules', scheduleRows, 'noSchedules')))],
      ['bookings', el('section', { id: 'companyViewBookings', class: 'company-feature-view', hidden: true },
        featureHeading('salesRecords', 'bookings', 'bookingsDescription'),
        bookingPanel,
        el('p', { class: 'company-record-note', 'data-company-i18n': 'customerBookingsNote' }, companyText('customerBookingsNote')))]
    ]);

    const navigationItems = [
      { id: 'overview', label: 'companyOverview', icon: '▦', group: 'workspace' },
      { id: 'buses', label: 'myBuses', icon: '▰', group: 'operations' },
      { id: 'schedules', label: 'schedules', icon: '↔', group: 'operations' },
      { id: 'bookings', label: 'bookings', icon: '▤', group: 'sales' }
    ];
    const navigationLinks = navigationItems.map(item => el('a', {
      href: `#${item.id}`,
      'data-company-feature': item.id
    }, el('span', { class: 'admin-feature-icon', 'aria-hidden': 'true' }, item.icon),
    el('span', { 'data-company-i18n': item.label }, companyText(item.label))));

    const navigationItemsGrouped = [];
    let activeGroup = '';
    navigationItems.forEach((item, index) => {
      if (item.group !== activeGroup) {
        activeGroup = item.group;
        navigationItemsGrouped.push(el('div', { class: 'admin-nav-group', 'data-company-i18n': item.group }, companyText(item.group)));
      }
      navigationItemsGrouped.push(navigationLinks[index]);
    });
    const navigation = el('nav', { class: 'admin-feature-nav', 'aria-label': companyText('companyDashboard') },
      ...navigationItemsGrouped);
    const backToWebsite = el('a', {
      class: 'btn btn-ghost admin-sidebar-back-link',
      href: pageHref('index.html'),
      'data-company-i18n': 'backToWebsite',
      onclick: event => {
        event.preventDefault();
        clearSession();
        location.href = pageHref('index.html');
      }
    }, companyText('backToWebsite'));
    const sidebar = el('aside', { class: 'admin-sidebar company-sidebar' }, backToWebsite, navigation);

    const search = el('input', {
      type: 'search',
      placeholder: companyText('search'),
      'aria-label': companyText('searchLabel'),
      'data-company-placeholder': 'search'
    });
    search.addEventListener('input', () => {
      const query = search.value.trim().toLocaleLowerCase();
      bookingSearchQuery = query;
      dashboard.querySelectorAll('.company-searchable-row').forEach(row => {
        const matchesSearch = !query || row.textContent.toLocaleLowerCase().includes(query);
        const matchesCategory = !row.hasAttribute('data-booking-category') ||
          activeBookingFilter === 'all' || row.dataset.bookingCategory === activeBookingFilter;
        row.hidden = !matchesSearch || !matchesCategory;
      });
      if (bookingRows.length) {
        const visibleBookings = bookingRows.some(row => !row.hidden);
        bookingEmpty.hidden = visibleBookings;
        bookingEmpty.dataset.companyI18n = bookings.length ? 'noMatchingBookings' : 'noBookings';
        bookingEmpty.textContent = companyText(bookingEmpty.dataset.companyI18n);
      }
    });

    function activateFeature(featureId) {
      const activeId = views.has(featureId) ? featureId : 'overview';
      views.forEach((view, id) => { view.hidden = id !== activeId; });
      navigationLinks.forEach(link => {
        const active = link.dataset.companyFeature === activeId;
        link.classList.toggle('active', active);
        if (active) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      });
    }

    navigationLinks.forEach(link => link.addEventListener('click', event => {
      event.preventDefault();
      const featureId = link.dataset.companyFeature;
      if (location.hash !== `#${featureId}`) history.pushState(null, '', `#${featureId}`);
      activateFeature(featureId);
      window.scrollTo(0, 0);
    }));
    const restoreFeatureFromUrl = () => activateFeature(location.hash.slice(1));
    window.onpopstate = restoreFeatureFromUrl;
    window.onhashchange = restoreFeatureFromUrl;
    const initialFeature = views.has(location.hash.slice(1)) ? location.hash.slice(1) : 'overview';
    activateFeature(initialFeature);
    if (location.hash !== `#${initialFeature}`) history.replaceState(null, '', `#${initialFeature}`);

    const initials = user.name.trim().split(/\s+/).slice(0, 2)
      .map(part => part.charAt(0)).join('').toLocaleUpperCase() || 'CO';
    const avatarButton = el('button', {
      id: 'companyAvatarButton',
      class: 'admin-avatar admin-avatar-button company-avatar-button',
      type: 'button',
      'aria-label': companyText('changePhoto'),
      title: companyText('changePhoto')
    }, initials);
    const avatarInput = el('input', {
      id: 'companyAvatarInput',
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
      'data-company-avatar-action': 'remove',
      'data-company-i18n': 'removePhoto',
      hidden: true
    }, companyText('removePhoto'));
    const avatarDialog = el('dialog', {
      id: 'companyAvatarDialog',
      class: 'admin-avatar-dialog',
      'aria-labelledby': 'companyAvatarDialogTitle'
    }, el('div', { class: 'admin-avatar-dialog-content' },
      el('h2', { id: 'companyAvatarDialogTitle', 'data-company-i18n': 'photoDialogTitle' }, companyText('photoDialogTitle')),
      el('p', { 'data-company-i18n': 'photoDialogDescription' }, companyText('photoDialogDescription')),
      avatarDialogStatus,
      el('div', { class: 'admin-avatar-dialog-actions' },
        el('button', {
          class: 'btn btn-primary',
          type: 'button',
          'data-company-avatar-action': 'choose',
          'data-company-i18n': 'choosePhoto'
        }, companyText('choosePhoto')),
        avatarRemoveButton,
        el('button', {
          class: 'admin-avatar-cancel',
          type: 'button',
          'data-company-avatar-action': 'cancel',
          'data-company-i18n': 'cancelEdit'
        }, companyText('cancelEdit')))));
    const logout = el('button', {
      class: 'admin-logout',
      type: 'button',
      'data-company-i18n': 'logout',
      onclick: () => {
        clearSession();
        location.href = pageHref('account.html');
      }
    }, companyText('logout'));
    const languageButtons = [
      el('button', {
        class: 'admin-language-option',
        type: 'button',
        'data-language': 'en',
        'aria-label': companyText('switchEnglish'),
        'aria-pressed': 'false'
      }, 'EN'),
      el('button', {
        class: 'admin-language-option',
        type: 'button',
        'data-language': 'km',
        'aria-label': companyText('switchKhmer'),
        'aria-pressed': 'false'
      }, 'ខ្មែរ')
    ];
    const languageSwitch = el('div', {
      class: 'admin-language-switch',
      role: 'group',
      'aria-label': companyText('language')
    }, ...languageButtons);
    languageButtons.forEach(button => button.addEventListener('click', () => applyCompanyLanguage(button.dataset.language)));
    const topbar = el('div', { class: 'admin-topbar' },
      el('div', { class: 'admin-topbar-profile' },
        avatarButton,
        avatarInput,
        el('span', { class: 'admin-account-name' }, user.name,
          el('small', { 'data-company-i18n': 'companyAccount' }, companyText('companyAccount')),
          avatarStatus)),
      el('label', { class: 'admin-search' }, search),
      el('div', { class: 'admin-account' }, languageSwitch, logout));
    const workspace = el('main', { class: 'admin-workspace company-workspace' }, topbar, ...views.values());

    dashboard.className = 'admin-shell company-shell';
    dashboard.replaceChildren(sidebar, workspace, avatarDialog);
    initializeCompanyAvatar(user, initials, avatarButton, avatarInput, avatarStatus, avatarDialog, avatarDialogStatus, avatarRemoveButton);
    applyCompanyLanguage(companyLanguage);
  } catch (error) {
    showMessage(error.message);
  }
}

async function init() {
  const user = await ensureSession();
  if (!user || user.role !== 'company') {
    showMessage(user ? 'companyOnly' : 'accountRequired');
    return;
  }
  await loadDashboard(user);
}

init();
