import { $, api, clearSession, el, ensureSession, fmtDate, fmtTime, money, pageHref } from './shared.js';
import { markLayoutReady } from './layout.js';

export { $, api, el, fmtDate, fmtTime, money, pageHref };

export const isAdminKhmer = () => document.body.dataset.language === 'km';
export const adminText = (english, khmer) => isAdminKhmer() ? khmer : english;
const ADMIN_CITIES_KM = {
  'Phnom Penh': 'ភ្នំពេញ',
  'Siem Reap': 'សៀមរាប',
  'Battambang': 'បាត់ដំបង',
  'Sihanoukville': 'ព្រះសីហនុ',
  'Kampot': 'កំពត',
  'Kampong Cham': 'កំពង់ចាម'
};
export const adminCity = name => isAdminKhmer() ? (ADMIN_CITIES_KM[name] || name) : name;
export const adminDate = value => isAdminKhmer()
  ? new Intl.DateTimeFormat('km-KH', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
    .format(new Date(String(value).replace(' ', 'T')))
  : fmtDate(value);

export function setAdminHeading(title, titleKm, description, descriptionKm) {
  const heading = document.querySelector('.admin-page-heading');
  if (!heading) return;
  document.title = isAdminKhmer() ? `${titleKm} | អ្នកគ្រប់គ្រង BoSoNa` : `${title} | BoSoNa Admin`;
  const kicker = heading.querySelector('.kicker');
  const titleElement = heading.querySelector('h1');
  const descriptionElement = heading.querySelector('p');
  if (kicker) kicker.textContent = adminText('Admin feature', 'មុខងារអ្នកគ្រប់គ្រង');
  if (titleElement) titleElement.textContent = adminText(title, titleKm);
  if (descriptionElement) descriptionElement.textContent = adminText(description, descriptionKm);
}

export function adminRoutePair(origin, destination) {
  return el('span', { class: 'admin-route-pair' },
    el('span', { class: 'admin-route-origin' }, origin || '—'),
    el('span', { class: 'admin-route-arrow', 'aria-hidden': 'true' }, '→'),
    el('span', { class: 'admin-route-destination' }, destination || '—'));
}

export function adminTableSection(title, headers, rows, emptyMessage, itemLabel, khmer = {}) {
  const isKhmer = document.body.dataset.language === 'km';
  const displayedTitle = isKhmer ? (khmer.title || title) : title;
  const displayedHeaders = isKhmer ? (khmer.headers || headers) : headers;
  const displayedEmpty = isKhmer ? (khmer.emptyMessage || emptyMessage) : emptyMessage;
  const displayedItem = isKhmer ? (khmer.itemLabel || itemLabel) : itemLabel;
  const displayedPlural = isKhmer
    ? (khmer.itemPlural || displayedItem)
    : (khmer.englishItemPlural || `${displayedItem}s`);
  const table = el('table', { class: `admin-data-table admin-data-table-${title.toLocaleLowerCase()}` },
    el('thead', {},
      el('tr', {}, ...displayedHeaders.map(header => el('th', { scope: 'col' }, header)))),
    el('tbody', {}, ...rows));
  return el('section', { class: 'card dashboard-panel admin-table-section' },
    el('div', { class: 'admin-table-heading' },
      el('h2', {}, displayedTitle),
      el('span', { class: 'admin-table-count' },
        `${rows.length} ${rows.length === 1 ? displayedItem : displayedPlural}`)),
    rows.length
      ? el('div', { class: 'admin-table-wrap' }, table)
      : el('p', { class: 'admin-table-empty' }, displayedEmpty));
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

const ADMIN_SHELL_TRANSLATIONS = {
  en: {
    workspace: 'Workspace', operations: 'Operations', finance: 'Finance', management: 'Management',
    overview: 'Overview', bookings: 'Bookings', routes: 'Routes & Schedules',
    income: 'Income & Expenses', users: 'Users', companies: 'Companies', buses: 'Buses',
    platform: 'Platform administration', back: '← Back to website',
    search: 'Search users, buses, routes, bookings, expenses…',
    administrator: 'Platform administrator', logout: 'Log out',
    changePhoto: 'Change profile photo', photoSaved: 'Profile photo saved in this browser.',
    photoInvalid: 'Choose a JPG, PNG, or WebP image.', photoTooLarge: 'Choose an image smaller than 8 MB.',
    photoSaveFailed: 'Could not save this image. Try a smaller photo.',
    photoDialogTitle: 'Edit profile photo',
    photoDialogDescription: 'Choose a photo from your device. It will be cropped and saved in this browser.',
    choosePhoto: 'Choose photo', removePhoto: 'Remove photo', cancelEdit: 'Cancel',
    photoRemoved: 'Profile photo removed.'
  },
  km: {
    workspace: 'កន្លែងធ្វើការ', operations: 'ប្រតិបត្តិការ', finance: 'ហិរញ្ញវត្ថុ', management: 'ការគ្រប់គ្រង',
    overview: 'ទិដ្ឋភាពទូទៅ', bookings: 'ការកក់', routes: 'ផ្លូវ និងកាលវិភាគ',
    income: 'ចំណូល និងចំណាយ', users: 'អ្នកប្រើប្រាស់', companies: 'ក្រុមហ៊ុន', buses: 'ឡានក្រុង',
    platform: 'ការគ្រប់គ្រងប្រព័ន្ធ', back: '← ត្រឡប់ទៅគេហទំព័រ',
    search: 'ស្វែងរកអ្នកប្រើប្រាស់ ឡាន ផ្លូវ ការកក់ និងចំណាយ…',
    administrator: 'អ្នកគ្រប់គ្រងប្រព័ន្ធ', logout: 'ចាកចេញ',
    changePhoto: 'ប្តូររូបភាពប្រវត្តិរូប', photoSaved: 'បានរក្សាទុករូបភាពក្នុងកម្មវិធីរុករកនេះ។',
    photoInvalid: 'សូមជ្រើសរើសរូបភាព JPG, PNG ឬ WebP។', photoTooLarge: 'សូមជ្រើសរើសរូបភាពតូចជាង 8 MB។',
    photoSaveFailed: 'មិនអាចរក្សាទុករូបភាពនេះបានទេ។ សូមសាកល្បងរូបភាពតូចជាងនេះ។',
    photoDialogTitle: 'កែរូបភាពប្រវត្តិរូប',
    photoDialogDescription: 'ជ្រើសរើសរូបភាពពីឧបករណ៍របស់អ្នក។ រូបភាពនឹងត្រូវកាត់ និងរក្សាទុកក្នុងកម្មវិធីរុករកនេះ។',
    choosePhoto: 'ជ្រើសរើសរូបភាព', removePhoto: 'លុបរូបភាព', cancelEdit: 'បោះបង់',
    photoRemoved: 'បានលុបរូបភាពប្រវត្តិរូប។'
  }
};

function translateAdminShell(language) {
  const dictionary = ADMIN_SHELL_TRANSLATIONS[language] || ADMIN_SHELL_TRANSLATIONS.en;
  document.querySelectorAll('[data-admin-language-key]').forEach(node => {
    node.textContent = dictionary[node.dataset.adminLanguageKey] || node.textContent;
  });
  const search = $('#adminSearch');
  if (search) {
    search.placeholder = dictionary.search;
    search.setAttribute('aria-label', dictionary.search);
  }
  const avatar = $('#adminAvatarButton');
  if (avatar) {
    avatar.setAttribute('aria-label', dictionary.changePhoto);
    avatar.title = dictionary.changePhoto;
  }
}

function initializeAdminAvatar(user, avatarButton, fileInput, status, dialog, dialogStatus, removeButton) {
  const storageKey = `bosona_admin_avatar_${user.id}`;
  const dictionary = () => ADMIN_SHELL_TRANSLATIONS[document.body.dataset.language] || ADMIN_SHELL_TRANSLATIONS.en;
  const setStatus = key => {
    [status, dialogStatus].forEach(node => {
      if (key) {
        node.dataset.adminLanguageKey = key;
        node.textContent = dictionary()[key];
      } else {
        delete node.dataset.adminLanguageKey;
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
    console.error('Unable to load the admin profile photo.', error);
    setStatus('photoSaveFailed');
  }
  avatarButton.addEventListener('click', () => dialog.showModal());
  dialog.querySelector('[data-avatar-action="choose"]').addEventListener('click', () => fileInput.click());
  dialog.querySelector('[data-avatar-action="cancel"]').addEventListener('click', () => dialog.close());
  removeButton.addEventListener('click', () => {
    try {
      localStorage.removeItem(storageKey);
      avatarButton.replaceChildren('AD');
      removeButton.hidden = true;
      setStatus('photoRemoved');
      dialog.close();
    } catch (error) {
      console.error('Unable to remove the admin profile photo.', error);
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
      console.error('Unable to update the admin profile photo.', error);
      setStatus('photoSaveFailed');
    } finally {
      fileInput.value = '';
    }
  });
}

function mountAdminShell() {
  const active = document.body.dataset.adminCurrent || 'overview';
  const navigation = $('#adminFeatureNav');
  const main = $('main');
  const hero = main.querySelector('.page-hero');
  const section = main.querySelector('.section');
  const container = section.querySelector('.container');
  const heroContent = hero.querySelector('.container');
  const displayName = el('strong', { id: 'adminDisplayName' }, 'Administrator');
  const avatarButton = el('button', {
    id: 'adminAvatarButton',
    class: 'admin-avatar admin-avatar-button',
    type: 'button',
    'aria-label': ADMIN_SHELL_TRANSLATIONS[localStorage.getItem('bosona_language') === 'km' ? 'km' : 'en'].changePhoto,
    title: ADMIN_SHELL_TRANSLATIONS[localStorage.getItem('bosona_language') === 'km' ? 'km' : 'en'].changePhoto
  }, 'AD');
  const avatarInput = el('input', {
    id: 'adminAvatarInput',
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
    'data-avatar-action': 'remove',
    'data-admin-language-key': 'removePhoto',
    hidden: true
  }, 'Remove photo');
  const avatarDialog = el('dialog', {
    id: 'adminAvatarDialog',
    class: 'admin-avatar-dialog',
    'aria-labelledby': 'adminAvatarDialogTitle'
  }, el('div', { class: 'admin-avatar-dialog-content' },
    el('h2', { id: 'adminAvatarDialogTitle', 'data-admin-language-key': 'photoDialogTitle' }, 'Edit profile photo'),
    el('p', { 'data-admin-language-key': 'photoDialogDescription' }, 'Choose a photo from your device. It will be cropped and saved in this browser.'),
    avatarDialogStatus,
    el('div', { class: 'admin-avatar-dialog-actions' },
      el('button', {
        class: 'btn btn-primary',
        type: 'button',
        'data-avatar-action': 'choose',
        'data-admin-language-key': 'choosePhoto'
      }, 'Choose photo'),
      avatarRemoveButton,
      el('button', {
        class: 'admin-avatar-cancel',
        type: 'button',
        'data-avatar-action': 'cancel',
        'data-admin-language-key': 'cancelEdit'
      }, 'Cancel'))));

  let currentGroup = '';
  ADMIN_FEATURES.forEach(feature => {
    if (feature.group !== currentGroup) {
      currentGroup = feature.group;
      navigation.append(el('span', {
        class: 'admin-nav-group',
        'data-admin-language-key': currentGroup.toLocaleLowerCase()
      }, currentGroup));
    }
    navigation.append(el('a', {
      href: feature.href,
      class: feature.id === active ? 'active' : '',
      'data-feature': feature.id,
      'aria-current': feature.id === active ? 'page' : false
    }, el('span', { class: 'admin-feature-icon', 'aria-hidden': 'true' }, feature.icon),
    el('span', { 'data-admin-language-key': feature.id === 'finance' ? 'income' : feature.id }, feature.name)));
  });

  hero.replaceChildren(...Array.from(heroContent.childNodes));
  hero.className = 'admin-page-heading';
  section.className = 'admin-page-content';
  container.className = 'admin-content-container';

  const sidebar = el('aside', { class: 'admin-sidebar' },
    el('a', {
      class: 'btn btn-ghost admin-sidebar-back-link',
      href: pageHref('index.html'),
      'data-admin-language-key': 'back',
      onclick: event => {
        event.preventDefault();
        clearSession();
        location.href = pageHref('index.html');
      }
    }, '← Back to website'),
    navigation);

  const savedLanguage = localStorage.getItem('bosona_language') === 'km' ? 'km' : 'en';
  const search = el('input', {
    id: 'adminSearch',
    type: 'search',
    placeholder: ADMIN_SHELL_TRANSLATIONS[savedLanguage].search,
    'aria-label': ADMIN_SHELL_TRANSLATIONS[savedLanguage].search
  });
  search.addEventListener('input', () => {
    const query = search.value.trim().toLocaleLowerCase();
    document.querySelectorAll('.admin-feature-card, .admin-record, .admin-searchable-row').forEach(record => {
      record.hidden = Boolean(query && !record.textContent.toLocaleLowerCase().includes(query));
    });
  });

  document.documentElement.lang = savedLanguage;
  document.body.dataset.language = savedLanguage;
  const languageButtons = ['en', 'km'].map(language => el('button', {
    class: 'admin-language-option' + (savedLanguage === language ? ' active' : ''),
    type: 'button',
    'aria-pressed': String(savedLanguage === language),
    'data-language': language
  }, language === 'km' ? 'ខ្មែរ' : 'EN'));
  const languageSwitch = el('div', {
    class: 'admin-language-switch',
    role: 'group',
    'aria-label': 'Choose language'
  }, ...languageButtons);
  languageButtons.forEach(button => button.addEventListener('click', () => {
    const language = button.dataset.language;
    localStorage.setItem('bosona_language', language);
    document.documentElement.lang = language === 'km' ? 'km' : 'en';
    document.body.dataset.language = language;
    languageButtons.forEach(option => {
      const active = option === button;
      option.classList.toggle('active', active);
      option.setAttribute('aria-pressed', String(active));
    });
    document.dispatchEvent(new CustomEvent('languagechange', { detail: { language } }));
    translateAdminShell(language);
  }));
  const workspace = el('div', { class: 'admin-topbar' },
    el('div', { class: 'admin-topbar-profile' },
      avatarButton,
      avatarInput,
      el('span', { class: 'admin-account-name' }, displayName,
        el('small', { 'data-admin-language-key': 'administrator' }, 'Platform administrator'),
        avatarStatus)),
    el('label', { class: 'admin-search' }, search),
    el('div', { class: 'admin-account' },
      languageSwitch,
      el('button', {
        class: 'admin-logout',
        type: 'button',
        'data-admin-language-key': 'logout',
        onclick: () => {
          clearSession();
          location.href = pageHref('account.html');
        }
      }, 'Log out')));

  const header = $('#siteHeader');
  const footer = $('#siteFooter');
  if (header) header.remove();
  if (footer) footer.remove();
  main.className = 'admin-workspace';
  main.replaceChildren(workspace, hero, section);
  document.body.append(el('div', { class: 'admin-shell' }, sidebar, main));
  document.body.append(avatarDialog);
  translateAdminShell(savedLanguage);
  markLayoutReady();
  return { displayName, avatarButton, avatarInput, avatarStatus, avatarDialog, avatarDialogStatus, avatarRemoveButton };
}

export async function initializeAdminPage() {
  window.addEventListener('pageshow', event => {
    if (event.persisted && !localStorage.getItem('bosona_token')) location.replace(pageHref('account.html'));
  });
  const {
    displayName, avatarButton, avatarInput, avatarStatus,
    avatarDialog, avatarDialogStatus, avatarRemoveButton
  } = mountAdminShell();

  const user = await ensureSession();
  if (user && user.role === 'admin') {
    displayName.textContent = user.name;
    initializeAdminAvatar(user, avatarButton, avatarInput, avatarStatus, avatarDialog, avatarDialogStatus, avatarRemoveButton);
    return true;
  }

  const content = $('#adminFeatureContent') || $('#adminDashboard');
  if (content) {
    content.replaceChildren(el('div', { class: 'card page-panel' },
      el('p', {}, user ? 'This page is available to administrator accounts.' : 'Log in with an administrator account to continue.'),
      el('a', { class: 'btn btn-primary', href: pageHref('account.html') }, 'Go to Account')));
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

export function adminSection(title, rows, emptyMessage, khmer = {}) {
  const isKhmer = document.body.dataset.language === 'km';
  return el('section', { class: 'card dashboard-panel' },
    el('h2', {}, isKhmer ? (khmer.title || title) : title),
    rows.length ? el('div', { class: 'dashboard-list' }, ...rows)
      : el('p', { class: 'sub' }, isKhmer ? (khmer.emptyMessage || emptyMessage) : emptyMessage));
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
