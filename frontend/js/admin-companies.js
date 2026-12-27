import {
  $, adminActionButton, adminTableSection, api, el, initializeAdminPage,
  runAdminAction, setAdminError, setAdminHeading
} from './admin-shared.js';

const results = $('#adminFeatureResults');

async function loadCompanies() {
  setAdminError('');
  results.replaceChildren();
  const companies = await api('/api/admin/companies');
  const khmer = document.body.dataset.language === 'km';
  const name = el('input', { required: true, maxlength: 100, placeholder: khmer ? 'ឈ្មោះក្រុមហ៊ុន' : 'Company name' });
  const phone = el('input', { maxlength: 30, placeholder: khmer ? 'ទូរស័ព្ទ (ជាជម្រើស)' : 'Phone (optional)' });
  const formError = el('p', { class: 'err', role: 'alert' });
  const form = el('form', { class: 'card dashboard-panel form-grid admin-create-form' },
    el('h2', {}, khmer ? 'បន្ថែមក្រុមហ៊ុន' : 'Add a Company'),
    el('label', {}, khmer ? 'ឈ្មោះក្រុមហ៊ុន' : 'Company name'), name,
    el('label', {}, khmer ? 'ទូរស័ព្ទ' : 'Phone'), phone,
    formError,
    el('button', { class: 'btn btn-primary', type: 'submit' }, khmer ? 'បន្ថែមក្រុមហ៊ុន' : 'Add Company'));
  form.addEventListener('submit', async event => {
    event.preventDefault();
    formError.textContent = '';
    try {
      await api('/api/admin/companies', {
        method: 'POST',
        body: JSON.stringify({ name: name.value.trim(), phone: phone.value.trim() })
      });
      await loadCompanies();
    } catch (error) {
      formError.textContent = error.message;
    }
  });

  const rows = companies.map(company => {
    const editButton = adminActionButton(khmer ? 'កែសម្រួល' : 'Edit', async () => {
      const companyName = prompt(khmer ? 'កែសម្រួលឈ្មោះក្រុមហ៊ុន' : 'Edit company name', company.name);
      if (companyName === null) return;
      const companyPhone = prompt(khmer ? 'កែសម្រួលលេខទូរស័ព្ទក្រុមហ៊ុន' : 'Edit company phone', company.phone || '');
      if (companyPhone === null) return;
      await runAdminAction(() => api(`/api/admin/companies/${company.id}`, {
        method: 'PUT',
        body: JSON.stringify({ name: companyName, phone: companyPhone })
      }), loadCompanies);
    });
    const deleteButton = adminActionButton(khmer ? 'លុប' : 'Delete', async () => {
      if (!confirm(`${khmer ? 'លុបក្រុមហ៊ុន' : 'Delete'} ${company.name}?`)) return;
      await runAdminAction(() => api(`/api/admin/companies/${company.id}`, { method: 'DELETE' }), loadCompanies);
    });
    deleteButton.classList.add('admin-table-delete');

    return el('tr', { class: 'admin-searchable-row' },
      el('td', { class: 'admin-table-primary' }, el('strong', {}, company.name)),
      el('td', {}, company.phone || '—'),
      el('td', {}, company.ownerName || (khmer ? 'មិនទាន់បានកំណត់' : 'Unassigned')),
      el('td', { class: 'admin-user-email' }, company.ownerEmail || '—'),
      el('td', { class: 'admin-table-actions-cell' },
        el('div', { class: 'admin-actions admin-table-actions' }, editButton, deleteButton)));
  });

  results.append(
    form,
    adminTableSection('Companies', ['Company', 'Phone', 'Owner', 'Owner email', 'Actions'], rows, 'No bus companies found.', 'company', {
      title: 'ក្រុមហ៊ុន',
      headers: ['ក្រុមហ៊ុន', 'ទូរស័ព្ទ', 'ម្ចាស់', 'អ៊ីមែលម្ចាស់', 'សកម្មភាព'],
      emptyMessage: 'រកមិនឃើញក្រុមហ៊ុនឡានក្រុងទេ។',
      itemLabel: 'ក្រុមហ៊ុន',
      itemPlural: 'ក្រុមហ៊ុន',
      englishItemPlural: 'companies'
    }));
}

async function init() {
  if (!await initializeAdminPage()) return;
  const updateLanguage = () => {
    setAdminHeading('Company Management', 'ការគ្រប់គ្រងក្រុមហ៊ុន',
      'Add, update, and review bus companies.',
      'បន្ថែម ធ្វើបច្ចុប្បន្នភាព និងពិនិត្យក្រុមហ៊ុនឡានក្រុង');
    loadCompanies().catch(error => setAdminError(error.message));
  };
  updateLanguage();
  document.addEventListener('languagechange', updateLanguage);
}

init();
