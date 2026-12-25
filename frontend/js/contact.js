import { $, api, detectLive, state } from './shared.js';
import { mountLayout, syncAccountNavigation } from './layout.js';

mountLayout();
syncAccountNavigation();

$('#contactForm').addEventListener('submit', async event => {
  event.preventDefault();
  const note = $('#contactNote');
  note.style.color = 'var(--green)';
  const payload = {
    name: $('#cName').value.trim(),
    email: $('#cEmail').value.trim(),
    message: $('#cMsg').value.trim()
  };
  await detectLive();
  if (!state.live) {
    note.textContent = 'Thanks! The booking server is not connected yet, so your message was not sent. It will work once the API is running.';
    note.style.color = 'var(--brown)';
    return;
  }
  try {
    await api('/api/contact', { method: 'POST', body: JSON.stringify(payload) });
    note.textContent = 'Thank you! Your message has been sent.';
    event.target.reset();
  } catch (error) {
    note.textContent = error.message;
    note.style.color = '#a3321f';
  }
});
