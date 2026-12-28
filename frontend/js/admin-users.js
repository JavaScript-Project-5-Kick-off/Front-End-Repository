import {
  $, adminActionButton, adminTableSection, adminText, api, el, initializeAdminPage,
  runAdminAction, setAdminError, setAdminHeading
} from './admin-shared.js';

const results = $('#adminFeatureResults');

async function loadUsers() {
  setAdminError('');
  results.replaceChildren();
  const users = await api('/api/admin/users');
  const khmer = document.body.dataset.language === 'km';
  const roleLabelsKm = { customer: 'អតិថិជន', company: 'ក្រុមហ៊ុន', admin: 'អ្នកគ្រប់គ្រង', unknown: 'មិនស្គាល់' };
  const rows = users.map(user => {
    const editButton = adminActionButton(khmer ? 'កែសម្រួល' : 'Edit', async () => {
      const name = prompt(khmer ? 'កែសម្រួលឈ្មោះអ្នកប្រើប្រាស់' : 'Edit user name', user.name);
      if (name === null) return;
      const email = prompt(khmer ? 'កែសម្រួលអ៊ីមែលអ្នកប្រើប្រាស់' : 'Edit user email', user.email);
      if (email === null) return;
      const role = prompt(khmer
        ? 'តួនាទី: customer (អតិថិជន), company (ក្រុមហ៊ុន), ឬ admin (អ្នកគ្រប់គ្រង)'
        : 'Role: customer, company, or admin', user.role);
      if (role === null) return;
      if (!['customer', 'company', 'admin'].includes(role)) {
        setAdminError(adminText(
          'Role must be customer, company, or admin.',
          'តួនាទីត្រូវតែជា customer, company ឬ admin។'
        ));
        return;
      }
      await runAdminAction(() => api(`/api/admin/users/${user.id}`, {
        method: 'PUT',
        body: JSON.stringify({ name, email, role, companyId: user.companyId })
      }), loadUsers);
    });
    const deleteButton = adminActionButton(khmer ? 'លុប' : 'Delete', async () => {
      if (!confirm(`${khmer ? 'លុបអ្នកប្រើប្រាស់' : 'Delete'} ${user.name}?`)) return;
      await runAdminAction(() => api(`/api/admin/users/${user.id}`, { method: 'DELETE' }), loadUsers);
    });
    deleteButton.classList.add('admin-table-delete');
    const roleKey = ['customer', 'company', 'admin'].includes(user.role) ? user.role : 'unknown';

    return el('tr', { class: 'admin-searchable-row' },
      el('td', { class: 'admin-table-primary' }, el('strong', {}, user.name)),
      el('td', { class: 'admin-user-email' }, user.email),
      el('td', {}, el('span', { class: `admin-role-badge admin-role-${roleKey}` },
        khmer ? roleLabelsKm[roleKey] : user.role)),
      el('td', { class: 'admin-table-actions-cell' },
        el('div', { class: 'admin-actions admin-table-actions' }, editButton, deleteButton)));
  });
  results.append(adminTableSection('Users', ['User', 'Email', 'Role', 'Actions'], rows, 'No user accounts found.', 'user', {
    title: 'អ្នកប្រើប្រាស់',
    headers: ['អ្នកប្រើប្រាស់', 'អ៊ីមែល', 'តួនាទី', 'សកម្មភាព'],
    emptyMessage: 'រកមិនឃើញគណនីអ្នកប្រើប្រាស់ទេ។',
    itemLabel: 'អ្នកប្រើប្រាស់',
    itemPlural: 'អ្នកប្រើប្រាស់'
  }));
}

async function init() {
  if (!await initializeAdminPage()) return;
  const updateLanguage = () => {
    setAdminHeading('User Management', 'ការគ្រប់គ្រងអ្នកប្រើប្រាស់',
      'Review accounts and manage user roles.',
      'ពិនិត្យគណនី និងគ្រប់គ្រងតួនាទីអ្នកប្រើប្រាស់');
    loadUsers().catch(error => setAdminError(error.message));
  };
  updateLanguage();
  document.addEventListener('languagechange', updateLanguage);
}

init();
