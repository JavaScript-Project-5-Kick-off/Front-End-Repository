import { $, api, detectLive, state } from './shared.js';
import { getLanguage, mountLayout, syncAccountNavigation } from './layout.js';

mountLayout();
syncAccountNavigation();

const contactForm = $('#contactForm');
if (!location.hash && window.scrollY === 0) {
  requestAnimationFrame(() => {
    if (location.hash || window.scrollY > 0) return;
    contactForm.scrollIntoView({
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'start'
    });
  });
}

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
    note.textContent = getLanguage() === 'km'
      ? 'អរគុណ! ម៉ាស៊ីនមេកក់មិនបានភ្ជាប់នៅឡើយទេ ដូច្នេះសាររបស់អ្នកមិនបានផ្ញើទេ។'
      : 'Thanks! The booking server is not connected yet, so your message was not sent. It will work once the API is running.';
    note.style.color = 'var(--brown)';
    return;
  }
  try {
    await api('/api/contact', { method: 'POST', body: JSON.stringify(payload) });
    note.textContent = getLanguage() === 'km' ? 'អរគុណ! សាររបស់អ្នកត្រូវបានផ្ញើរួចរាល់។' : 'Thank you! Your message has been sent.';
    event.target.reset();
  } catch (error) {
    note.textContent = error.message;
    note.style.color = '#a3321f';
  }
});
