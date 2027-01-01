import { $, DESTS, assetHref, clearSession, el, ensureSession, pageHref } from './shared.js';

const header = `<header class="nav" id="top">
  <div class="container nav-inner">
    <a href="${pageHref('index.html')}" class="brand" aria-label="BoSoNa home">
      <span class="logo-badge"><img class="logo" src="${assetHref('img/logo.png')}" alt="" width="37" height="20"></span>
      <span class="brand-name">BoSoNa</span>
    </a>
    <button class="nav-toggle" id="navToggle" aria-label="Open menu" aria-expanded="false"><span></span><span></span><span></span></button>
    <nav class="nav-links" id="navLinks">
      <a data-nav="home" href="${pageHref('index.html')}" data-i18n="navHome">Home</a>
      <a data-nav="routes" href="${pageHref('routes.html')}" data-i18n="navBook">Book Me</a>
      <a data-nav="about" href="${pageHref('about.html')}" data-i18n="navAbout">About Us</a>
      <a data-nav="team" href="${pageHref('team.html')}" data-i18n="navTeam">Our Team</a>
      <a data-nav="contact" href="${pageHref('contact.html')}" data-i18n="navContact">Contact</a>
      <div class="language-switch" role="group" aria-label="Language">
        <button type="button" data-language="en" aria-label="Switch to English">EN</button>
        <button type="button" data-language="km" aria-label="Switch to Khmer">ខ្មែរ</button>
      </div>
      <a data-nav="dashboard" class="btn btn-ghost nav-cta nav-profile-link" id="dashboardLink" href="${pageHref('account.html')}" hidden>
        <span class="nav-profile-avatar" id="dashboardAvatar" aria-hidden="true"></span>
        <span class="nav-profile-label" data-i18n="navDashboard">My Dashboard</span>
      </a>
      <a data-nav="account" class="btn btn-ghost nav-cta" id="accountLink" href="${pageHref('account.html')}" data-i18n="navLogin">Login</a>
    </nav>
  </div>
</header>`;

const footer = `<footer class="footer">
  <div class="container footer-grid">
    <div>
      <a href="${pageHref('index.html')}" class="brand"><span class="logo-badge"><img class="logo" src="${assetHref('img/logo.png')}" alt="" width="37" height="20"></span><span class="brand-name">BoSoNa</span></a>
      <p class="muted" data-i18n="footerText">Travel Made Simple. Bus ticket booking for journeys across Cambodia.</p>
      <div class="social social-light" aria-label="Social media">
        <a href="#" aria-label="Facebook"><svg viewBox="0 0 24 24"><path d="M14 8h3V4h-3a4 4 0 0 0-4 4v2H7v4h3v7h4v-7h3l1-4h-4V8z"/></svg></a>
        <a href="#" aria-label="Telegram"><svg viewBox="0 0 24 24"><path d="M21 4L3 11l6 2 2 6 3-4 5 4z"/></svg></a>
        <a href="#" aria-label="Instagram"><svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.5"/></svg></a>
      </div>
    </div>
    <div><h4 data-i18n="quickLinks">Quick Links</h4><ul><li><a href="${pageHref('index.html')}" data-i18n="navHome">Home</a></li><li><a href="${pageHref('routes.html')}" data-i18n="navBook">Book Me</a></li><li><a href="${pageHref('account.html')}" data-i18n="accountTitle">Account</a></li><li><a href="${pageHref('about.html')}" data-i18n="navAbout">About Us</a></li><li><a href="${pageHref('team.html')}" data-i18n="navTeam">Our Team</a></li><li><a href="${pageHref('contact.html')}" data-i18n="navContact">Contact</a></li></ul></div>
    <div><h4>Popular Destinations</h4><ul id="footerDestinations"></ul></div>
    <div><h4>Contact</h4><ul class="muted"><li>hello@bosona.test</li><li>+855 12 345 678</li><li>Phnom Penh, Cambodia</li></ul></div>
  </div>
  <div class="container copy">© <span id="year"></span> BoSoNa. All rights reserved.</div>
</footer>`;

export function mountLayout() {
  $('#siteHeader').innerHTML = header;
  $('#siteFooter').innerHTML = footer;
  $('#year').textContent = new Date().getFullYear();
  setupLanguage();
  const page = document.body.dataset.page;
  const active = $(`[data-nav="${page}"]`) ||
    (page === 'company' || page === 'admin' ? $('#dashboardLink') : null);
  if (active) active.classList.add('active');

  const toggle = $('#navToggle');
  const links = $('#navLinks');
  const updateMenuLabel = expanded => {
    const language = getLanguage();
    toggle.setAttribute('aria-label', language === 'km'
      ? (expanded ? 'បិទម៉ឺនុយ' : 'បើកម៉ឺនុយ')
      : (expanded ? 'Close menu' : 'Open menu'));
  };
  updateMenuLabel(false);
  toggle.addEventListener('click', () => {
    const expanded = links.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(expanded));
    updateMenuLabel(expanded);
  });
  document.addEventListener('languagechange', () => updateMenuLabel(links.classList.contains('open')));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && links.classList.contains('open')) {
      links.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      updateMenuLabel(false);
      toggle.focus();
    }
  });
  document.addEventListener('click', event => {
    if (!links.classList.contains('open') || links.contains(event.target) || toggle.contains(event.target)) return;
    links.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    updateMenuLabel(false);
  });
  links.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    links.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    updateMenuLabel(false);
  }));

  const destinationList = $('#footerDestinations');
  DESTS.forEach(destination => destinationList.append(
    el('li', {}, el('a', { href: pageHref(`routes.html?to=${encodeURIComponent(destination.name)}`) }, destination.name))
  ));
  setupReveal();
  markLayoutReady();
}

export function markLayoutReady() {
  setupImageMotion();
  document.documentElement.classList.add('layout-ready');
}

export async function syncAccountNavigation() {
  const user = await ensureSession();
  const accountLink = $('#accountLink');
  const dashboardLink = $('#dashboardLink');
  if (accountLink) {
    accountLink.href = pageHref('account.html');
    const key = user ? 'navLogout' : 'navLogin';
    accountLink.dataset.i18n = key;
    accountLink.textContent = getLanguage() === 'km' ? translations.km[key] : translations.en[key];
    accountLink.onclick = user ? event => {
      event.preventDefault();
      clearSession();
      location.href = pageHref('account.html');
    } : null;
  }
  if (dashboardLink) {
    dashboardLink.hidden = !user;
    if (user) {
      const dashboardPages = { customer: 'account.html', company: 'company.html', admin: 'admin.html' };
      dashboardLink.href = pageHref(dashboardPages[user.role] || 'account.html');
      const avatar = $('#dashboardAvatar');
      if (avatar) {
        const initial = String(user.name || '').trim().charAt(0).toLocaleUpperCase();
        const savedAvatar = localStorage.getItem(`bosona_customer_avatar_${user.id}`);
        if (savedAvatar) {
          avatar.replaceChildren(el('img', { src: savedAvatar, alt: '' }));
        } else {
          avatar.textContent = initial;
        }
      }
    }
  }
  return user;
}

const translations = {
  en: { navLogin: 'Login', navLogout: 'Logout', navDashboard: 'My Dashboard' },
  km: {
    navHome: 'ទំព័រដើម',
    navBook: 'កក់ឡាន',
    navAbout: 'អំពីយើង',
    navTeam: 'ក្រុមការងាររបស់យើង',
    navContact: 'ទំនាក់ទំនង',
    navLogin: 'ចូលគណនី',
    navLogout: 'ចាកចេញ',
    navDashboard: 'ផ្ទាំងគ្រប់គ្រងរបស់ខ្ញុំ',
    dashboard: 'ផ្ទាំងគ្រប់គ្រង',
    travelSimple: 'ធ្វើដំណើរអោយសម្រួល',
    journeyStarts: 'ដំណើររបស់អ្នកចាប់ផ្តើមនៅទីនេះ',
    heroSub: 'ធ្វើដំណើរកាត់កម្ពុជា ដោយការកក់ឡានចរណ៍ងាយស្រួល ដំណើរល្អផាសុក និងការគ្រប់គ្រងសំបុត្រអនឡាញ',
    departureCity: 'ទីក្រុងចេញដំណើរ',
    destinationCity: 'ទីក្រុងគោលដៅ',
    travelDate: 'កាលបរិច្ឆេទធ្វើដំណើរ',
    searchBuses: 'ស្វែងរកឡាន',
    popularKicker: 'ទៅទីណាបន្ទាប់?',
    popularTitle: 'ស្វែងយល់ទិសដៅពេញនិយម',
    popularSub: 'ប្រាំមួយទីកន្លែងពេញនិយមរបស់កម្ពុជា សម្រាប់ការកក់ដ៏សម្រួល',
    whyKicker: 'មូលហេតុសម្រាប់ BoSoNa',
    whyTitle: 'ហេតុអ្វីជ្រើសរើស BoSoNa?',
    feature1Title: 'កក់សំបុត្រតាមអនឡាញងាយស្រួល',
    feature1Text: 'ស្វែងរកផ្លូវ ប្រៀបធៀបតម្លៃ និងកក់ពីទូរស័ព្ទ ឬកុំព្យូទ័រនៅតែគ្រាន់តែប៉ុន្មានសកម្មភាព។',
    feature2Title: 'ជ្រើសរើសកៅអីងាយស្រួល',
    feature2Text: 'មើលកៅអីទំនេរនៅលើផែនទីជាក់លាក់ និងជ្រើសរើសកៅអីដែលអ្នកចូលចិត្តមុនធ្វើដំណើរ',
    feature3Title: 'ការបញ្ជាក់ការកក់សុវត្ថិភាព',
    feature3Text: 'រាល់ការកក់ទទួលបានលេខកូដពិសេស ដើម្បីបញ្ជាក់កៅអី និងសំបុត្ររបស់អ្នក',
    feature4Title: 'គ្រប់គ្រងសំបុត្របានងាយ',
    feature4Text: 'រកសំបុត្ររបស់អ្នកដោយលេខកូដ បង្ហាញស្ថានភាព និងលុបការកក់ដែលមានសិទ្ធិលុប',
    howKicker: 'បីជំហានសាមញ្ញ',
    howTitle: 'របៀបប្រើ',
    step1Title: 'ស្វែងរកឡានរបស់អ្នក',
    step1Text: 'ជ្រើសរើសទីក្រុង និងកាលបរិច្ឆេទ រួចមើលឡាន តម្លៃ និងកៅអីទំនេរ',
    step2Title: 'ជ្រើសរើសកៅអី',
    step2Text: 'ជ្រើសរើសកៅអីនៅលើផែនទីកៅអី បន្ទាប់ពីកក់ហើយ កៅអីនឹងត្រូវបានបញ្ចប់',
    step3Title: 'បញ្ជាក់ការកក់',
    step3Text: 'បញ្ចូលព័ត៌មានរបស់អ្នក និងទទួលបានសំបុត្រអេឡិចត្រូនិកមានលេខកូដពិសេស',
    reviewsKicker: 'មតិអ្នកដំណើរ',
    reviewsTitle: 'អ្នកដំណើរនិយាយថា',
    reviewSub: 'មតិយកជាគំរូ ហើយមតិពិតនឹងបង្ហាញបន្ទាប់ពីដាក់ប្រើ',
    routesKicker: 'កាលវិភាគ និងតម្លៃ',
    routesTitle: 'ផ្លូវឡានដែលមាន',
    routesSub: 'ជ្រើសរើសផ្លូវ និងកាលវិភាគដើម្បីបន្តទៅជ្រើសរើសកៅអី',
    routeFrom: 'ចេញពី',
    routeTo: 'ទៅ',
    routeDate: 'កាលបរិច្ឆេទធ្វើដំណើរ',
    searchRoutes: 'ស្វែងរកផ្លូវ',
    routeEmpty: 'មិនមានឡានត្រូវនឹងការស្វែងរកទេ។ សូមសាកល្បងកាលបរិច្ឆេទ ឬផ្លូវផ្សេង',
    showMore: 'មើលកាលវិភាគបន្ថែម',
    anyCity: 'គ្រប់ទីក្រុង',
    anyDestination: 'គ្រប់ទិសដៅ',
    allRoutes: 'ផ្លូវទាំងអស់',
    departs: 'ចេញដំណើរ',
    arrives: 'មកដល់',
    perSeat: ' / កៅអី',
    seat: 'កៅអី',
    seats: 'កៅអី',
    available: 'នៅទំនេរ',
    availableSample: 'នៅទំនេរ (គំរូ)',
    soldOut: 'កៅអីអស់',
    bookNow: 'កក់ឥឡូវ',
    liveAvailability: 'សភាពទំនេរផ្ទាល់',
    liveStatus: 'កៅអី និងតម្លៃមកពីប្រព័ន្ធកក់ BoSoNa',
    sampleStatus: 'ទិន្នន័យគំរូ',
    sampleStatusText: 'ម៉ាស៊ីនមេកក់មិនបានភ្ជាប់ទេ ដូច្នេះផ្លូវ តម្លៃ និងកៅអីនេះជាឧទាហរណ៍',
    aboutKicker: 'អំពី BoSoNa',
    aboutTitle: 'ធ្វើឲ្យការធ្វើដំណើរក្នុងប្រទេសកម្ពុជាស្រួលជាងមុន',
    aboutSub: 'ធ្វើដំណើរអោយសម្រួល',
    storyKicker: 'រឿងរ៉ាវរបស់យើង',
    storyTitle: 'ការធ្វើដំណើរដោយឡានក្រុង ធ្វើអោយសាមញ្ញ',
    storyText1: 'BoSoNa គឺជាវេទិកាកក់សំបុត្រឡានក្រុងដែលរចនាឡើងដើម្បីធ្វើឲ្យការធ្វើដំណើរក្នុងប្រទេសកម្ពុជាស្រួល និងងាយស្រួលជាងមុន។',
    storyText2: 'BoSoNa ផ្តល់ទិសដៅ សាកល្បងកៅអីទំនេរ ជ្រើសរើសកៅអី និងទទួលសំបុត្រអេឡិចត្រូនិកជាមួយលេខកូដពិសេស។',
    storyBullet1: 'កាលវិភាគ កៅអី និងតម្លៃច្បាស់លាស់',
    storyBullet2: 'លេខកូដកក់ពិសេសសម្រាប់សំបុត្រនីមួយៗ',
    storyBullet3: 'ប្រើបានលើទូរស័ព្ទ ថេប្លេត និងកុំព្យូទ័រ',
    meetTeam: 'ស្វែងយល់អំពីក្រុមការងាររបស់យើង',
    teamKicker: 'ក្រុមការងាររបស់យើង',
    teamTitle: 'ក្រុមការងារដែលផ្តោតលើការធ្វើដំណើរងាយស្រួល',
    teamSub: 'យើងកំពុងបង្កើតវិធីសាមញ្ញជាងមុនសម្រាប់អ្នកដំណើរ និងក្រុមហ៊ុនឡានក្រុងក្នុងការរៀបចំការធ្វើដំណើរទូទាំងប្រទេសកម្ពុជា។',
    ceoKicker: 'សារពីនាយកប្រតិបត្តិ',
    ceoTitle: 'ការធ្វើដំណើរដែលងាយស្រួលរៀបចំ',
    ceoMessage: 'ក្នុងនាមជានាយកប្រតិបត្តិរបស់ BoSoNa ខ្ញុំជឿថាការរៀបចំដំណើរតាមឡានក្រុងគួរតែមានភាពងាយស្រួល និងអាចទុកចិត្តបាន។ ក្រុមការងាររបស់យើងកំពុងរួមបញ្ចូលផ្លូវ កាលវិភាគ ការជ្រើសរើសកៅអី និងព័ត៌មានសំបុត្រនៅកន្លែងតែមួយ។ យើងនឹងបន្តស្តាប់អ្នកដំណើរ និងដៃគូក្រុមហ៊ុនឡានក្រុង ដើម្បីកែលម្អ BoSoNa។',
    ceoRole: 'នាយកប្រតិបត្តិ',
    teamFocusTitle: 'ការងាររួមរបស់យើង',
    teamFocusSub: 'យើងយកចិត្តទុកដាក់លើគ្រប់ដំណាក់កាល ចាប់ពីការស្វែងរកដំណើរ រហូតដល់ការឡើងជិះឡាន។',
    travelerFocusTitle: 'បទពិសោធន៍អ្នកដំណើរ',
    travelerFocusText: 'យើងចង់ធ្វើឱ្យការប្រៀបធៀបផ្លូវ ការជ្រើសរើសកៅអី និងការតាមដានព័ត៌មានការកក់មានភាពងាយស្រួល។',
    partnerFocusTitle: 'ឧបករណ៍សម្រាប់ក្រុមហ៊ុនឡានក្រុង',
    partnerFocusText: 'យើងបង្កើតឧបករណ៍ដែលជួយក្រុមហ៊ុនរៀបចំឡាន កាលវិភាគ និងការកក់។',
    improvementFocusTitle: 'ការកែលម្អជាបន្តបន្ទាប់',
    improvementFocusText: 'យើងបន្តកែលម្អ BoSoNa ដោយផ្អែកលើតម្រូវការរបស់អ្នកដំណើរ និងដៃគូដឹកជញ្ជូន។',
    contactKicker: 'យើងរួចរាល់ជួយអ្នក',
    contactTitle: 'ទាក់ទងមកយើង',
    contactSub: 'មានសំណួរអំពីការធ្វើដំណើរ? ផ្ញើសារមកយើង',
    getInTouch: 'ទំនាក់ទំនង',
    emailLabel: 'អ៊ីមែល',
    phoneLabel: 'ទូរស័ព្ទ',
    locationLabel: 'ទីតាំង',
    sendMessageTitle: 'ផ្ញើសារមកយើង',
    messageLabel: 'សារ',
    yourName: 'ឈ្មោះរបស់អ្នក',
    messageLabel: 'សារ',
    sendMessage: 'ផ្ញើសារ',
    accountKicker: 'គណនី BoSoNa របស់អ្នក',
    accountTitle: 'គណនី',
    accountSub: 'ចូលគណនី ឬបង្កើតគណនីថ្មី',
    createAccount: 'បង្កើតគណនី',
    fullName: 'ឈ្មោះពេញ',
    password: 'ពាក្យសម្ងាត់',
    bookingKicker: 'បញ្ចប់ការធ្វើដំណើររបស់អ្នក',
    bookingTitle: 'កក់កៅអីរបស់អ្នក',
    bookingSub: 'ជ្រើសរើសកៅអី បញ្ចូលព័ត៌មានអ្នកដំណើរ និងបញ្ជាក់ការកក់',
    loadingTrip: 'កំពុងផ្ទុកព័ត៌មានការធ្វើដំណើរ…',
    footerText: 'ធ្វើដំណើរអោយសម្រួល។ កក់សំបុត្រឡានក្រុងសម្រាប់ការធ្វើដំណើរក្នុងប្រទេសកម្ពុជា',
    quickLinks: 'តំណភ្ជាប់រហ័ស'
  }
};

export const cityNamesKm = {
  'Phnom Penh': 'ភ្នំពេញ',
  'Siem Reap': 'សៀមរាប',
  'Battambang': 'បាត់ដំបង',
  'Sihanoukville': 'ព្រះសីហនុ',
  'Kampot': 'កំពត',
  'Kampong Cham': 'កំពង់ចាម'
};

export const destinationNamesKm = { ...cityNamesKm };

export const destinationTextsKm = {
  'Phnom Penh': 'រាជធានី ដែលមានដើមដល់ទន្លេ វិមានរាជវាំង ទីផ្សារ និងម្ហូបដ៏ល្អ',
  'Siem Reap': 'ទឹកដីសម្រាប់ប្រាសាទអង្គរវត្ត និងកន្លែងអង្គរដ៏ល្បីពិភពលោក',
  'Battambang': 'ទីកន្លែងជាការប្រវត្តិសាស្ត្រ ចម្ការ រទេះឫស្សី និងសិល្បៈកាន់តែចម្រើន',
  'Sihanoukville': 'ឆ្នេរសមុទ្រ និងកំពង់ផែសម្រាប់កោះមួយចំនួននៃឈូងសមុទ្រ',
  'Kampot': 'ភាពស្ងប់សាន្តតាមមាត់ទន្លេ ស្រ្ការម្រេច និងភ្នំបូកគោ',
  'Kampong Cham': 'ទីក្រុងមេគង្គដែលមានស្ពានឫស្សីល្បី និងជនបទស្ងប់សាន្ត'
};

export function getLanguage() {
  return document.body.dataset.language || (localStorage.getItem('bosona_language') === 'km' ? 'km' : 'en');
}

export function t(key) {
  if (getLanguage() !== 'km') return '';
  return translations.km[key] || '';
}

function setupLanguage() {
  const buttons = document.querySelectorAll('[data-language]');
  const saved = localStorage.getItem('bosona_language');
  const initial = saved === 'km' ? 'km' : 'en';
  const originalText = new Map();
  document.querySelectorAll('[data-i18n]').forEach(node => {
    originalText.set(node, node.textContent);
  });

  const applyLanguage = language => {
    document.documentElement.lang = language === 'km' ? 'km' : 'en';
    document.body.dataset.language = language;
    localStorage.setItem('bosona_language', language);
    buttons.forEach(button => button.classList.toggle('active', button.dataset.language === language));
    document.querySelectorAll('[data-i18n]').forEach(node => {
      const text = translations[language][node.dataset.i18n];
      node.textContent = text || originalText.get(node);
    });
    document.dispatchEvent(new CustomEvent('languagechange', { detail: { language } }));
  };

  buttons.forEach(button => button.addEventListener('click', () => applyLanguage(button.dataset.language)));
  applyLanguage(initial);
}

function setupReveal() {
  if (!('IntersectionObserver' in window)) {
    document.querySelectorAll('.reveal').forEach(node => node.classList.add('in'));
    return;
  }
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in');
      observer.unobserve(entry.target);
    }
  }), { threshold: .12 });
  document.querySelectorAll('.reveal:not(.in)').forEach(node => observer.observe(node));
}

function setupImageMotion() {
  const markImage = image => {
    if (image.classList.contains('logo')) return;
    if (!image.hasAttribute('loading')) image.loading = 'lazy';
    image.decoding = 'async';
    image.classList.add('image-fade');
    const markReady = () => image.classList.add('image-ready');
    if (image.complete) markReady();
    else {
      image.addEventListener('load', markReady, { once: true });
      image.addEventListener('error', markReady, { once: true });
    }
  };
  document.querySelectorAll('img').forEach(markImage);
  const observer = new MutationObserver(records => records.forEach(record => record.addedNodes.forEach(node => {
    if (!(node instanceof Element)) return;
    if (node.matches('img')) markImage(node);
    node.querySelectorAll('img').forEach(markImage);
  })));
  observer.observe(document.body, { childList: true, subtree: true });
}
