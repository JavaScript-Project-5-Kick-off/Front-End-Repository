import {
  $, adminActionButton, adminRecord, adminSection, api, el, initializeAdminPage,
  runAdminAction, setAdminError, setAdminHeading
} from './admin-shared.js';

const results = $('#adminFeatureResults');
const busTypesKm = { Standard: 'ធម្មតា', 'VIP Sleeper': 'គ្រែ VIP', Express: 'រហ័ស' };
const busTypeName = value => document.body.dataset.language === 'km' ? (busTypesKm[value] || value) : value;

async function loadBuses() {
  setAdminError('');
  results.replaceChildren();
  const [buses, companies] = await Promise.all([
    api('/api/buses'),
    api('/api/admin/companies')
  ]);
  const khmer = document.body.dataset.language === 'km';
  const name = el('input', { required: true, maxlength: 100, placeholder: khmer ? 'ឈ្មោះឡានក្រុង' : 'Bus name' });
  const plateNumber = el('input', { required: true, maxlength: 30, placeholder: khmer ? 'លេខផ្លាកឡាន' : 'Plate number' });
  const busType = el('input', {
    maxlength: 40,
    value: khmer && busTypesKm.Standard ? busTypesKm.Standard : 'Standard',
    placeholder: khmer ? 'ប្រភេទឡាន' : 'Bus type'
  });
  const totalSeats = el('input', { type: 'number', min: 10, max: 60, value: 32, required: true });
  const companyId = el('select', { required: true },
    el('option', { value: '' }, khmer ? 'ជ្រើសរើសក្រុមហ៊ុន' : 'Choose a company'),
    ...companies.map(company => el('option', { value: company.id }, company.name)));
  const formError = el('p', { class: 'err', role: 'alert' });
  const form = el('form', { class: 'card dashboard-panel form-grid admin-create-form' },
    el('h2', {}, khmer ? 'បន្ថែមឡានក្រុង' : 'Add a Bus'),
    el('label', {}, khmer ? 'ឈ្មោះឡានក្រុង' : 'Bus name'), name,
    el('label', {}, khmer ? 'លេខផ្លាកឡាន' : 'Plate number'), plateNumber,
    el('label', {}, khmer ? 'ប្រភេទឡាន' : 'Bus type'), busType,
    el('label', {}, khmer ? 'ចំនួនកៅអីសរុប' : 'Total seats'), totalSeats,
    el('label', {}, khmer ? 'ក្រុមហ៊ុន' : 'Company'), companyId,
    formError,
    el('button', { class: 'btn btn-primary', type: 'submit' }, khmer ? 'បន្ថែមឡានក្រុង' : 'Add Bus'));
  form.addEventListener('submit', async event => {
    event.preventDefault();
    formError.textContent = '';
    try {
      await api('/api/buses', {
        method: 'POST',
        body: JSON.stringify({
          name: name.value.trim(),
          plateNumber: plateNumber.value.trim(),
          busType: busType.value.trim() === busTypesKm.Standard ? 'Standard' : busType.value.trim(),
          totalSeats: Number(totalSeats.value),
          companyId: Number(companyId.value)
        })
      });
      await loadBuses();
    } catch (error) {
      formError.textContent = error.message;
    }
  });
  const rows = buses.map(bus => adminRecord(
    `${bus.name} · ${bus.plateNumber} · ${busTypeName(bus.busType)} · ${bus.totalSeats} ${khmer ? 'កៅអី' : 'seats'} · ${bus.company}`,
    [
      adminActionButton(khmer ? 'កែសម្រួល' : 'Edit', async () => {
        const name = prompt(khmer ? 'កែសម្រួលឈ្មោះឡានក្រុង' : 'Edit bus name', bus.name);
        if (name === null) return;
        const plateNumber = prompt(khmer ? 'កែសម្រួលលេខផ្លាកឡាន' : 'Edit plate number', bus.plateNumber);
        if (plateNumber === null) return;
        const busType = prompt(khmer ? 'កែសម្រួលប្រភេទឡាន' : 'Edit bus type', bus.busType);
        if (busType === null) return;
        const totalSeats = prompt(khmer ? 'កែសម្រួលចំនួនកៅអីសរុប' : 'Edit total seats', String(bus.totalSeats));
        if (totalSeats === null) return;
        await runAdminAction(() => api(`/api/buses/${bus.id}`, {
          method: 'PUT',
          body: JSON.stringify({ name, plateNumber, busType, totalSeats: Number(totalSeats) })
        }), loadBuses);
      }),
      adminActionButton(khmer ? 'លុប' : 'Delete', async () => {
        if (!confirm(`${khmer ? 'លុបឡានក្រុង' : 'Delete bus'} ${bus.name}?`)) return;
        await runAdminAction(() => api(`/api/buses/${bus.id}`, { method: 'DELETE' }), loadBuses);
      })
    ]
  ));
  results.append(form, adminSection('Buses', rows, 'No buses found.', {
    title: 'ឡានក្រុង',
    emptyMessage: 'រកមិនឃើញឡានក្រុងទេ។'
  }));
}

async function init() {
  if (!await initializeAdminPage()) return;
  const updateLanguage = () => {
    setAdminHeading('Bus Management', 'ការគ្រប់គ្រងឡានក្រុង',
      'Review and update buses across the platform.',
      'ពិនិត្យ និងធ្វើបច្ចុប្បន្នភាពឡានក្រុងទូទាំងប្រព័ន្ធ');
    loadBuses().catch(error => setAdminError(error.message));
  };
  updateLanguage();
  document.addEventListener('languagechange', updateLanguage);
}

init();
