export const CITIES = ['Phnom Penh', 'Siem Reap', 'Battambang', 'Sihanoukville', 'Kampot', 'Kampong Cham'];

export const PROVINCES = [
  { name: 'Phnom Penh', value: 'Phnom Penh' },
  { name: 'Banteay Meanchey', value: 'Banteay Meanchey' },
  { name: 'Battambang', value: 'Battambang' },
  { name: 'Kampong Cham', value: 'Kampong Cham' },
  { name: 'Kampong Chhnang', value: 'Kampong Chhnang' },
  { name: 'Kampong Speu', value: 'Kampong Speu' },
  { name: 'Kampong Thom', value: 'Kampong Thom' },
  { name: 'Kampot', value: 'Kampot' },
  { name: 'Kandal', value: 'Kandal' },
  { name: 'Kep', value: 'Kep' },
  { name: 'Koh Kong', value: 'Koh Kong' },
  { name: 'Kratie', value: 'Kratie' },
  { name: 'Mondulkiri', value: 'Mondulkiri' },
  { name: 'Oddar Meanchey', value: 'Oddar Meanchey' },
  { name: 'Pailin', value: 'Pailin' },
  { name: 'Preah Sihanouk', value: 'Sihanoukville' },
  { name: 'Preah Vihear', value: 'Preah Vihear' },
  { name: 'Prey Veng', value: 'Prey Veng' },
  { name: 'Pursat', value: 'Pursat' },
  { name: 'Ratanakiri', value: 'Ratanakiri' },
  { name: 'Siem Reap', value: 'Siem Reap' },
  { name: 'Stung Treng', value: 'Stung Treng' },
  { name: 'Svay Rieng', value: 'Svay Rieng' },
  { name: 'Takeo', value: 'Takeo' },
  { name: 'Tboung Khmum', value: 'Tboung Khmum' }
];

export const DESTS = [
  { name: 'Phnom Penh', img: 'phnom-penh.png', c1: '#1B4D3E', c2: '#D4A574', text: 'The capital: riverside walks, the Royal Palace, markets and the best food in the country.' },
  { name: 'Siem Reap', img: 'siem-reap.png', c1: '#6B4423', c2: '#D4A574', text: 'Gateway to Angkor Wat and the temples of Angkor, a world-famous sunrise.' },
  { name: 'Battambang', img: 'battambang.png', c1: '#2f5d40', c2: '#D4A574', text: 'Colonial charm, countryside, the bamboo train and a growing arts scene.' },
  { name: 'Sihanoukville', img: 'sihanoukville.png', c1: '#1B4D3E', c2: '#6B4423', text: 'Beaches and the ferry port for the islands of the Gulf of Thailand.' },
  { name: 'Kampot', img: 'kampot.png', c1: '#6B4423', c2: '#1B4D3E', text: 'Riverside calm, pepper farms and the cool hills of Bokor Mountain.' },
  { name: 'Kampong Cham', img: 'kampong-cham.png', c1: '#2f5d40', c2: '#6B4423', text: 'A Mekong town with the famous bamboo bridge and quiet countryside.' }
];

const ROUTES = [
  ['Phnom Penh', 'Siem Reap', ['07:00', '13:00', '22:30'], 360, 12, 'VIP Sleeper'],
  ['Siem Reap', 'Phnom Penh', ['07:30', '13:30', '22:00'], 360, 12, 'VIP Sleeper'],
  ['Phnom Penh', 'Battambang', ['07:30', '14:00'], 300, 10, 'Standard'],
  ['Battambang', 'Phnom Penh', ['08:00', '14:30'], 300, 10, 'Standard'],
  ['Phnom Penh', 'Sihanoukville', ['07:00', '12:00', '16:00'], 240, 9, 'Express'],
  ['Sihanoukville', 'Phnom Penh', ['07:30', '12:30', '16:30'], 240, 9, 'Express'],
  ['Phnom Penh', 'Kampot', ['08:00', '14:00'], 180, 7, 'Standard'],
  ['Kampot', 'Phnom Penh', ['08:30', '14:30'], 180, 7, 'Standard'],
  ['Phnom Penh', 'Kampong Cham', ['07:00', '11:00', '15:00'], 150, 5, 'Standard'],
  ['Kampong Cham', 'Phnom Penh', ['07:30', '11:30', '15:30'], 150, 5, 'Standard']
];

export const state = {
  live: false,
  token: localStorage.getItem('bosona_token') || '',
  user: null
};

const configuredApi = window.BOSONA_CONFIG && window.BOSONA_CONFIG.API_BASE;
const API = typeof configuredApi === 'string' ? configuredApi.trim().replace(/\/+$/, '') : '';

export const $ = (selector, root = document) => root.querySelector(selector);

const appRoot = new URL('../', import.meta.url);
export const pageHref = page => new URL(page === 'index.html' ? page : `pages/${page}`, appRoot).href;
export const assetHref = asset => new URL(asset, appRoot).href;

export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (key === 'class') node.className = value;
    else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else if (value !== false && value != null) node.setAttribute(key, value);
  }
  children.flat().forEach(child => node.append(child instanceof Node ? child : document.createTextNode(String(child))));
  return node;
}

const pad = number => String(number).padStart(2, '0');
export const ymd = date => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
export const toDate = value => new Date(value.replace(' ', 'T'));
export const fmtTime = value => toDate(value).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
export const fmtDate = value => toDate(value).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
export const money = value => '$' + Number(value).toFixed(2).replace(/\.00$/, '');
export const duration = (start, end) => {
  const minutes = Math.round((toDate(end) - toDate(start)) / 60000);
  return `${Math.floor(minutes / 60)}h ${minutes % 60 ? pad(minutes % 60) + 'm' : ''}`.trim();
};

export async function api(path, options = {}) {
  if (!API) throw new Error('The BoSoNa API is not configured. Set API_BASE in js/config.js to enable live features.');
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (state.token) headers.Authorization = 'Bearer ' + state.token;
  const response = await fetch(API + path, { ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw Object.assign(new Error(data.error || 'Something went wrong.'), { status: response.status });
  return data;
}

export async function detectLive() {
  if (!API) {
    state.live = false;
    return false;
  }
  try {
    const controller = new AbortController();
    setTimeout(() => controller.abort(), 2500);
    const response = await fetch(API + '/api/health', { signal: controller.signal });
    state.live = response.ok && (await response.json()).ok === true;
  } catch {
    state.live = false;
  }
  return state.live;
}

const hash = (a, b) => {
  let value = (a * 2654435761 + b * 40503) >>> 0;
  value ^= value >>> 13;
  value = Math.imul(value, 1274126177) >>> 0;
  return (value % 1000) / 1000;
};

export const sampleStore = {
  get() {
    try { return JSON.parse(localStorage.getItem('bosona_sample_bookings') || '{}'); }
    catch { return {}; }
  },
  set(value) {
    try { localStorage.setItem('bosona_sample_bookings', JSON.stringify(value)); }
    catch { throw new Error('Sample booking could not be saved in this browser.'); }
  }
};

export function sampleTrips() {
  const trips = [];
  let id = 1;
  const now = new Date();
  for (let day = 0; day < 14; day++) {
    for (const [from, to, times, minutes, price, busType] of ROUTES) {
      for (const time of times) {
        const [hour, minute] = time.split(':').map(Number);
        const departure = new Date(now);
        departure.setDate(now.getDate() + day);
        departure.setHours(hour, minute, 0, 0);
        if (departure <= now) { id++; continue; }
        const arrival = new Date(departure.getTime() + minutes * 60000);
        const format = date => `${ymd(date)} ${pad(date.getHours())}:${pad(date.getMinutes())}:00`;
        trips.push({ id: 's' + id, num: id, from, to, departAt: format(departure), arriveAt: format(arrival), price, busType, totalSeats: 32 });
        id++;
      }
    }
  }
  return trips;
}

export function sampleTaken(trip) {
  const taken = new Set();
  for (let seat = 1; seat <= trip.totalSeats; seat++) if (hash(trip.num, seat) < 0.28) taken.add(seat);
  Object.values(sampleStore.get()).forEach(booking => {
    if (booking.tripId === trip.id && booking.status === 'confirmed') booking.seats.forEach(seat => taken.add(seat));
  });
  return taken;
}

export async function loadTrips(filters = {}) {
  if (state.live) {
    const query = new URLSearchParams();
    if (filters.from) query.set('from', filters.from);
    if (filters.to) query.set('to', filters.to);
    if (filters.date) query.set('date', filters.date);
    return api('/api/trips?' + query);
  }
  return sampleTrips()
    .filter(trip => (!filters.from || trip.from === filters.from) &&
      (!filters.to || trip.to === filters.to) &&
      (!filters.date || trip.departAt.startsWith(filters.date)))
    .map(trip => ({ ...trip, availableSeats: trip.totalSeats - sampleTaken(trip).size }));
}

export function sampleBook(trip, passenger) {
  if (!passenger.name || !/^[0-9+\s-]{7,20}$/.test(passenger.phone)) {
    throw new Error('Please enter your name and a valid phone number.');
  }
  const store = sampleStore.get();
  const taken = sampleTaken(trip);
  if (passenger.seats.some(seat => taken.has(seat))) {
    throw Object.assign(new Error('Sorry, one of those seats was just taken. Please choose again.'), { status: 409 });
  }
  const code = 'BSN-' + Math.floor(Math.random() * 0xffffff).toString(16).toUpperCase().padStart(6, '0');
  store[code] = {
    code, tripId: trip.id, from: trip.from, to: trip.to, departAt: trip.departAt, arriveAt: trip.arriveAt,
    busType: trip.busType, name: passenger.name, phone: passenger.phone, seats: passenger.seats,
    totalPrice: trip.price * passenger.seats.length, status: 'confirmed', sample: true
  };
  sampleStore.set(store);
  return { code, seats: passenger.seats, totalPrice: trip.price * passenger.seats.length };
}

export async function ensureSession() {
  if (!state.token) return null;
  try {
    if (!state.live) await detectLive();
    if (!state.live) {
      clearSession();
      return null;
    }
    state.user = (await api('/api/auth/me')).user;
    return state.user;
  } catch {
    state.token = '';
    state.user = null;
    localStorage.removeItem('bosona_token');
    return null;
  }
}

export function clearSession() {
  state.token = '';
  state.user = null;
  localStorage.removeItem('bosona_token');
}
