import { $, DESTS, el, ensureSession, pageHref } from './shared.js';

const logoUrl = new URL('../img/logo.png', import.meta.url).href;

const header = `
<header class="nav" id="top">
  <div class="container nav-inner">
    <a href="${pageHref('index.html')}" class="brand" aria-label="BoSoNa home">
      <span class="logo-badge"><img class="logo" src="${logoUrl}" alt=""></span>
      <span class="brand-name">BoSoNa</span>
    </a>
    <button class="nav-toggle" id="navToggle" aria-label="Open menu" aria-expanded="false"><span></span><span></span><span></span></button>
    <nav class="nav-links" id="navLinks">
      <a data-nav="home" href="${pageHref('index.html')}">Home</a>
      <a data-nav="routes" href="${pageHref('routes.html')}">Routes</a>
      <a data-nav="about" href="${pageHref('about.html')}">About Us</a>
      <a data-nav="contact" href="${pageHref('contact.html')}">Contact</a>
      <a href="${pageHref('routes.html')}" class="btn btn-gold nav-cta">Book Tickets</a>
      <a data-nav="account" class="btn btn-ghost nav-cta" id="accountLink" href="${pageHref('account.html')}">Login</a>
      <a data-nav="dashboard" class="btn btn-gold nav-cta" id="dashboardLink" href="${pageHref('account.html')}" hidden>Dashboard</a>
    </nav>
  </div>
</header>`;

const footer = `<footer class="footer">
  <div class="container footer-grid">
    <div>
<<<<<<< HEAD
      <a href="${pageHref('index.html')}" class="brand"><span class="logo-badge"><img class="logo" src="${logoUrl}" alt="BoSoNa"></span><span class="brand-name">BoSoNa</span></a>
=======
      <a href="${pageHref('index.html')}" class="brand"><span class="logo-badge"><img class="logo" src="${logoUrl}" alt=""></span><span class="brand-name">BoSoNa</span></a>
>>>>>>> 63569b0f81fa5e0bd7f62cbf82e5d9e109202215
      <p class="muted">Travel Made Simple. Bus ticket booking for journeys across Cambodia.</p>
      <div class="social social-light" aria-label="Social media">
        <a href="#" aria-label="Facebook"><svg viewBox="0 0 24 24"><path d="M14 8h3V4h-3a4 4 0 0 0-4 4v2H7v4h3v7h4v-7h3l1-4h-4V8z"/></svg></a>
        <a href="#" aria-label="Telegram"><svg viewBox="0 0 24 24"><path d="M21 4L3 11l6 2 2 6 3-4 5 4z"/></svg></a>
        <a href="#" aria-label="Instagram"><svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.5"/></svg></a>
      </div>
    </div>
    <div><h4>Quick Links</h4><ul><li><a href="${pageHref('index.html')}">Home</a></li><li><a href="${pageHref('routes.html')}">Routes</a></li><li><a href="${pageHref('account.html')}">Account</a></li><li><a href="${pageHref('about.html')}">About Us</a></li><li><a href="${pageHref('contact.html')}">Contact</a></li></ul></div>
    <div><h4>Popular Destinations</h4><ul id="footerDestinations"></ul></div>
    <div><h4>Contact</h4><ul class="muted"><li>hello@bosona.test</li><li>+855 12 345 678</li><li>Phnom Penh, Cambodia</li></ul></div>
  </div>
  <div class="container copy">© <span id="year"></span> BoSoNa. All rights reserved.</div>
</footer>`;

export function mountLayout() {
  $('#siteHeader').innerHTML = header;
  $('#siteFooter').innerHTML = footer;
  $('#year').textContent = new Date().getFullYear();
  const page = document.body.dataset.page;
  const active = $(`[data-nav="${page}"]`) ||
    (page === 'company' || page === 'admin' ? $('#dashboardLink') : null);
  if (active) active.classList.add('active');

  const toggle = $('#navToggle');
  const links = $('#navLinks');
  toggle.addEventListener('click', () => {
    const expanded = links.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(expanded));
  });
  links.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    links.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  }));

  const destinationList = $('#footerDestinations');
  DESTS.forEach(destination => destinationList.append(
    el('li', {}, el('a', { href: `${pageHref('routes.html')}?to=${encodeURIComponent(destination.name)}` }, destination.name))
  ));
  setupReveal();
}

export async function syncAccountNavigation() {
  const user = await ensureSession();
  const accountLink = $('#accountLink');
  const dashboardLink = $('#dashboardLink');
  if (user) {
    accountLink.textContent = user.name;
    accountLink.href = pageHref('account.html');
    if (user.role === 'company' || user.role === 'admin') {
      dashboardLink.hidden = false;
      dashboardLink.href = pageHref(user.role + '.html');
      dashboardLink.textContent = 'Dashboard';
    }
  }
  return user;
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
