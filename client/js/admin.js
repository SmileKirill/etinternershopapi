const user = getUser();
if (!user || user.role !== 'ADMIN') {
  window.location.href = 'login.html';
}

document.getElementById('nav-logout')?.addEventListener('click', logout);

async function loadCategories() {
  const res = await api('/categories');
  const select = document.getElementById('admin-category');
  (res.data || []).forEach((c) => {
    const opt = document.createElement('option');
    opt.value = c.id;
    opt.textContent = c.name;
    select.appendChild(opt);
  });
}

async function loadProducts() {
  const res = await api('/products?limit=50');
  const products = res.data.products || [];
  const el = document.getElementById('admin-products');
  if (!products.length) {
    el.innerHTML = '<p class="empty">Нет товаров</p>';
    return;
  }
  el.innerHTML = `
    <table class="admin-table">
      <thead>
        <tr><th>Название</th><th>Цена</th><th>Остаток</th><th></th></tr>
      </thead>
      <tbody>
        ${products
          .map(
            (p) => `
          <tr>
            <td>${p.name}</td>
            <td>${Number(p.price).toLocaleString('ru-RU')} ₽</td>
            <td>${p.stock}</td>
            <td><button class="btn btn-sm btn-danger" onclick="deleteProduct('${p.id}')">Удалить</button></td>
          </tr>
        `
          )
          .join('')}
      </tbody>
    </table>
  `;
}

async function deleteProduct(id) {
  if (!confirm('Удалить товар?')) return;
  try {
    await api(`/products/${id}`, { method: 'DELETE' });
    loadProducts();
  } catch (e) {
    alert(e.message);
  }
}

document.getElementById('product-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target;
  const msg = document.getElementById('admin-msg');
  msg.classList.add('hidden');

  const fd = new FormData();
  fd.append('name', form.name.value);
  fd.append('description', form.description.value);
  fd.append('price', form.price.value);
  fd.append('stock', form.stock.value);
  if (form.categoryId.value) fd.append('categoryId', form.categoryId.value);
  if (form.image.files[0]) fd.append('image', form.image.files[0]);

  try {
    await api('/products', { method: 'POST', body: fd });
    form.reset();
    loadProducts();
    msg.textContent = 'Товар создан';
    msg.style.color = 'var(--success)';
    msg.classList.remove('hidden');
  } catch (err) {
    msg.textContent = err.message;
    msg.style.color = 'var(--danger)';
    msg.classList.remove('hidden');
  }
});

loadCategories().then(loadProducts);
