import {
  $, adminActionButton, adminDate, adminRecord, adminSection, adminText, api, el, initializeAdminPage,
  isAdminKhmer, money, runAdminAction, setAdminError, setAdminHeading
} from './admin-shared.js';

const summary = $('#financeSummary');
const expenseList = $('#financeExpenses');
const form = $('#expenseForm');
const descriptionInput = $('#expenseDescription');
const categoryInput = $('#expenseCategory');
const amountInput = $('#expenseAmount');
const dateInput = $('#expenseDate');

const categoryLabels = {
  Fuel: 'ប្រេងឥន្ធនៈ',
  Maintenance: 'ការថែទាំ',
  Staff: 'បុគ្គលិក',
  Operations: 'ប្រតិបត្តិការ',
  Marketing: 'ទីផ្សារ',
  Other: 'ផ្សេងៗ'
};

function translateFinanceForm() {
  const khmer = isAdminKhmer();
  setAdminHeading(
    'Income & Expenses', 'ចំណូល និងចំណាយ',
    'Track paid booking income, operating expenses, and your net outcome.',
    'តាមដានចំណូលពីការកក់ដែលបានបង់ ចំណាយប្រតិបត្តិការ និងលទ្ធផលសុទ្ធរបស់អ្នក'
  );
  form.querySelector('.finance-form-heading h2').textContent = khmer ? 'កត់ត្រាចំណាយ' : 'Record an Expense';
  form.querySelector('.finance-form-heading p').textContent = khmer
    ? 'បន្ថែមចំណាយប្រតិបត្តិការ ដើម្បីរក្សាទិដ្ឋភាពហិរញ្ញវត្ថុឲ្យត្រឹមត្រូវ'
    : 'Add operating costs to keep your financial overview accurate.';
  form.querySelector('label[for="expenseDescription"]').textContent = khmer ? 'ការពិពណ៌នា' : 'Description';
  descriptionInput.placeholder = khmer ? 'ឧ. ការថែទាំឡានក្រុង' : 'e.g. Bus maintenance';
  form.querySelector('label[for="expenseCategory"]').textContent = khmer ? 'ប្រភេទ' : 'Category';
  [...categoryInput.options].forEach(option => {
    option.textContent = khmer ? (categoryLabels[option.value] || option.value) : option.value;
  });
  form.querySelector('label[for="expenseAmount"]').textContent = khmer ? 'ចំនួនទឹកប្រាក់ (ដុល្លារអាមេរិក)' : 'Amount (USD)';
  form.querySelector('label[for="expenseDate"]').textContent = khmer ? 'កាលបរិច្ឆេទចំណាយ' : 'Expense date';
  form.querySelector('button[type="submit"]').textContent = khmer ? 'បន្ថែមចំណាយ' : 'Add Expense';
  form.querySelector('.finance-form-hint').textContent = khmer ? 'រូបិយប័ណ្ណ៖ ដុល្លារអាមេរិក' : 'Currency: USD';
}

function categoryName(category) {
  return isAdminKhmer() ? (categoryLabels[category] || category) : category;
}

function localDate() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function metricCard(label, value, note, state = '') {
  return el('article', { class: `card finance-metric ${state}` },
    el('span', { class: 'finance-metric-label' }, label),
    el('strong', { class: 'finance-metric-value' }, value),
    el('span', { class: 'finance-metric-note' }, note));
}

async function loadFinance() {
  setAdminError('');
  const finance = await api('/api/admin/finance');
  summary.replaceChildren(
    metricCard(adminText('Total income', 'ចំណូលសរុប'), money(finance.income), `${finance.paidBookings} ${adminText('paid bookings', 'ការកក់ដែលបានបង់')}`),
    metricCard(adminText('Total expenses', 'ចំណាយសរុប'), money(finance.expenses), `${finance.records.length} ${adminText('recorded expenses', 'ចំណាយដែលបានកត់ត្រា')}`),
    metricCard(adminText('Net outcome', 'លទ្ធផលសុទ្ធ'), money(finance.outcome),
      adminText('Income minus expenses', 'ចំណូលដកចំណាយ'), finance.outcome >= 0 ? 'positive' : 'negative')
  );

  const rows = finance.records.map(record => adminRecord(
    `${adminDate(record.expenseDate)} · ${categoryName(record.category)} · ${record.description} · ${money(record.amount)}`,
    [
      adminActionButton(adminText('Edit', 'កែសម្រួល'), async () => {
        const description = prompt(adminText('Edit expense description', 'កែសម្រួលការពិពណ៌នាចំណាយ'), record.description);
        if (description === null) return;
        const category = prompt(adminText('Edit expense category', 'កែសម្រួលប្រភេទចំណាយ'), record.category);
        if (category === null) return;
        const amount = prompt(adminText('Edit amount in USD', 'កែសម្រួលចំនួនទឹកប្រាក់ជាដុល្លារអាមេរិក'), String(record.amount));
        if (amount === null) return;
        const expenseDate = prompt(adminText('Edit expense date (YYYY-MM-DD)', 'កែសម្រួលកាលបរិច្ឆេទចំណាយ (YYYY-MM-DD)'), record.expenseDate);
        if (expenseDate === null) return;
        if (!description.trim() || !category.trim() || !Number.isFinite(Number(amount)) || Number(amount) <= 0 ||
            !/^\d{4}-\d{2}-\d{2}$/.test(expenseDate)) {
          setAdminError(adminText(
            'Enter a description, category, positive amount, and valid date.',
            'សូមបញ្ចូលការពិពណ៌នា ប្រភេទ ចំនួនទឹកប្រាក់វិជ្ជមាន និងកាលបរិច្ឆេទត្រឹមត្រូវ។'
          ));
          return;
        }
        await runAdminAction(() => api(`/api/admin/expenses/${record.id}`, {
          method: 'PUT',
          body: JSON.stringify({ description, category, amount: Number(amount), expenseDate })
        }), loadFinance);
      }),
      adminActionButton(adminText('Delete', 'លុប'), async () => {
        if (!confirm(`${adminText('Delete expense', 'លុបចំណាយ')} "${record.description}"?`)) return;
        await runAdminAction(() => api(`/api/admin/expenses/${record.id}`, { method: 'DELETE' }), loadFinance);
      })
    ]
  ));
  expenseList.replaceChildren(adminSection('Expense records', rows, 'No expenses recorded yet.', {
    title: 'កំណត់ត្រាចំណាយ',
    emptyMessage: 'មិនទាន់មានចំណាយដែលបានកត់ត្រាទេ។'
  }));
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  setAdminError('');
  try {
    await api('/api/admin/expenses', {
      method: 'POST',
      body: JSON.stringify({
        description: descriptionInput.value.trim(),
        category: categoryInput.value,
        amount: Number(amountInput.value),
        expenseDate: dateInput.value
      })
    });
    form.reset();
    dateInput.value = localDate();
    await loadFinance();
  } catch (error) {
    setAdminError(error.message);
  }
});

dateInput.value = localDate();
if (await initializeAdminPage()) {
  const updateLanguage = () => {
    translateFinanceForm();
    loadFinance().catch(error => {
      summary.replaceChildren(el('p', { class: 'card page-panel err' }, error.message));
      expenseList.replaceChildren();
    });
  };
  translateFinanceForm();
  document.addEventListener('languagechange', updateLanguage);
  try {
    await loadFinance();
  } catch (error) {
    summary.replaceChildren(el('p', { class: 'card page-panel err' }, error.message));
    expenseList.replaceChildren();
  }
}
