const form = document.getElementById('food-form');
const list = document.getElementById('food-list');
const emptyState = document.getElementById('empty-state');
const template = document.getElementById('food-card-template');
const formTitle = document.getElementById('form-title');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');

const f = {
  id: document.getElementById('food-id'),
  name: document.getElementById('name'),
  quantity: document.getElementById('quantity'),
  category: document.getElementById('category'),
  expiryDate: document.getElementById('expiryDate'),
  notes: document.getElementById('notes')
};

let foods = [];

const search = document.getElementById('search');
const filterCategory = document.getElementById('filter-category');
const sortSelect = document.getElementById('sort');

function getVisible() {
  const q = search.value.trim().toLowerCase();
  const cat = filterCategory.value;

  const result = foods.filter(food =>
    (!cat || food.category === cat) &&
    (!q || food.name.toLowerCase().includes(q))
  );

  const sorts = {
    expiry: (a, b) => new Date(a.expiryDate) - new Date(b.expiryDate),
    name: (a, b) => a.name.localeCompare(b.name),
    newest: (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  };
  return result.sort(sorts[sortSelect.value]);
}

[search, filterCategory, sortSelect].forEach(el => {
  el.addEventListener('input', render);
});

async function api(path, options = {}) {
  const res = await fetch(`/api/foods${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localStorage.getItem('token')}`
    }
  });

  // Token rejected by the server -> log in again
  if (res.status === 401) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    location.replace('index.html');
    throw new Error('Session expired');
  }

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

function daysLeft(expiryDate) {
  const [y, m, d] = expiryDate.slice(0, 10).split('-').map(Number);
  const expiry = new Date(y, m - 1, d);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((expiry - today) / 86400000);
}

function expiryStatus(days) {
  if (days < 0) return { cls: 'expired', text: `Expired ${-days} day${days === -1 ? '' : 's'} ago` };
  if (days === 0) return { cls: 'soon', text: 'Expires today' };
  if (days <= 3) return { cls: 'soon', text: `${days} day${days === 1 ? '' : 's'} left` };
  return { cls: 'fresh', text: `${days} days left` };
}

function render() {
  const visible = getVisible();
  list.innerHTML = '';

  emptyState.hidden = visible.length > 0;
  emptyState.textContent = foods.length === 0
    ? 'Nothing here yet. Add your first item!'
    : 'No foods match your search.';

  visible.forEach(food => {
    const card = template.content.cloneNode(true);
    const status = expiryStatus(daysLeft(food.expiryDate));

    card.querySelector('.food-name').textContent = food.name;
    card.querySelector('.food-meta').textContent =
      `${food.category} · Qty ${food.quantity} · ${food.expiryDate.slice(0, 10)}`;

    const badge = card.querySelector('.badge');
    badge.textContent = status.text;
    badge.classList.add(status.cls);

    card.querySelector('.edit-btn').addEventListener('click', () => startEdit(food));
    card.querySelector('.delete-btn').addEventListener('click', () => removeFood(food));

    list.appendChild(card);
  });
}

async function loadFoods() {
  try {
    foods = await api('');
    render();
  } catch (err) {
    console.error(err);
  }
}

function startEdit(food) {
  f.id.value = food._id;
  f.name.value = food.name;
  f.quantity.value = food.quantity;
  f.category.value = food.category;
  f.expiryDate.value = food.expiryDate.slice(0, 10);
  f.notes.value = food.notes || '';

  formTitle.textContent = 'Edit food';
  submitBtn.textContent = 'Update';
  cancelBtn.hidden = false;
  form.scrollIntoView({ behavior: 'smooth' });
}

function resetForm() {
  form.reset();
  f.id.value = '';
  formTitle.textContent = 'Add food';
  submitBtn.textContent = 'Save';
  cancelBtn.hidden = true;
}

cancelBtn.addEventListener('click', resetForm);

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const body = JSON.stringify({
    name: f.name.value.trim(),
    quantity: Number(f.quantity.value) || 1,
    category: f.category.value,
    expiryDate: f.expiryDate.value,
    notes: f.notes.value.trim()
  });

  submitBtn.disabled = true;
  try {
    if (f.id.value) {
      await api(`/${f.id.value}`, { method: 'PUT', body });
    } else {
      await api('', { method: 'POST', body });
    }
    resetForm();
    await loadFoods();
  } catch (err) {
    alert(err.message);
  } finally {
    submitBtn.disabled = false;
  }
});

async function removeFood(food) {
  if (!confirm(`Delete ${food.name}?`)) return;
  try {
    await api(`/${food._id}`, { method: 'DELETE' });
    await loadFoods();
  } catch (err) {
    alert(err.message);
  }
}

loadFoods();