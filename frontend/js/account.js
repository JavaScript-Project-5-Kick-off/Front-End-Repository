import { $, api, clearSession, detectLive, el, state } from './shared.js';
import { mountLayout, syncAccountNavigation } from './layout.js';
import { createTicketCard } from './tickets.js';

mountLayout();
const forms = $('#accountForms');
const customerAccount = $('#customerAccount');
const message = $('#accountMessage');
const loginForm = $('#loginForm');
const registerForm = $('#registerForm');
const loginTab = $('#loginTab');
const registerTab = $('#registerTab');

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

async function showCustomerTrips(user) {
  forms.hidden = true;
  customerAccount.hidden = false;
  customerAccount.replaceChildren(
    el('div', { class: 'account-heading' },
      el('div', {}, el('span', { class: 'kicker' }, 'Welcome back'), el('h2', {}, user.name), el('p', {}, 'Your account and recent trips.')),
      el('button', { class: 'btn btn-secondary', type: 'button', onclick: () => { clearSession(); location.reload(); } }, 'Logout')),
    el('h2', { class: 'dashboard-title' }, 'My Trips')
  );
  try {
    const bookings = await api('/api/bookings/my');
    if (!bookings.length) customerAccount.append(el('p', { class: 'card page-panel' }, 'No bookings found for this account.'));
    else bookings.forEach(booking => customerAccount.append(createTicketCard({ ...booking, name: user.name }, () => location.reload())));
  } catch (error) {
    customerAccount.append(el('p', { class: 'err' }, error.message));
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
    sessionStorage.setItem('bosona_token', state.token);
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
registerTab.addEventListener('click', () => showForm('register'));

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
      message.replaceChildren(
        el('div', { class: 'card page-panel' },
          el('p', {}, `You are signed in as ${user.name}.`),
          el('a', { class: 'btn btn-primary', href: destination }, 'Open Dashboard'),
          el('button', { class: 'btn btn-secondary', type: 'button', onclick: () => { clearSession(); location.reload(); } }, 'Logout'))
      );
      forms.hidden = true;
    } else {
      await showCustomerTrips(user);
    }
  }
}

initAccount();
