let currentPage = 1;

async function loadCategories() {
  try {
    const res = await api('/categories');
    const select = document.getElementById('category-filter');
    (res.data || []).forEach((c) => {
      const opt = document.createElement('option');
      opt.value = c.id;
      opt.textContent = c.name;
      select.appendChild(opt);
    });
  } catch (e) {
    console.error(e);
  }
}

async function loadProducts(page = 1) {
  currentPage = page;
  const search = document.getElementById('search').value.trim();
  const categoryId = document.getElementById('category-filter').value;
  const minPrice = document.getElementById('min-price').value;
  const maxPrice = document.getElementById('max-price').value;

  const params = new URLSearchParams({ page, limit: 12 });
  if (search) params.set('search', search);
  if (categoryId) params.set('categoryId', categoryId);
  if (minPrice) params.set('minPrice', minPrice);
  if (maxPrice) params.set('maxPrice', maxPrice);

  try {
    const res = await api(`/products?${params}`);
    const { products, pagination } = res.data;
    const grid = document.getElementById('products');
    const empty = document.getElementById('empty');
    const pag = document.getElementById('pagination');

    if (!products.length) {
      grid.innerHTML = '';
      empty.classList.remove('hidden');
      pag.innerHTML = '';
      return;
    }
    empty.classList.add('hidden');

    grid.innerHTML = products
      .map(
        (p) => `
      <article class="product-card">
        <a href="product.html?id=${p.id}">
          <img src="${p.imageUrl ? (p.imageUrl.startsWith('http') ? p.imageUrl : 'http://localhost:3000' + p.imageUrl) : 'https://placehold.co/300x200/1a2332/8b9bb4?text=No+Image'}" alt="${p.name}" />
        </a>
        <div class="body">
          <h3><a href="product.html?id=${p.id}" style="color:inherit;text-decoration:none">${p.name}</a></h3>
          <div class="price">${Number(p.price).toLocaleString('ru-RU')} ₽</div>
          <div class="meta">${p.category?.name || 'Без категории'} · Остаток: ${p.stock}</div>
          <button class="btn btn-sm" onclick="addToCart('${p.id}')">В корзину</button>
        </div>
      </article>
    `
      )
      .join('');

    pag.innerHTML = '';
    for (let i = 1; i <= pagination.pages; i++) {
      const btn = document.createElement('button');
      btn.textContent = i;
      if (i === pagination.page) btn.classList.add('active');
      btn.onclick = () => loadProducts(i);
      pag.appendChild(btn);
    }
  } catch (e) {
    console.error(e);
  }
}

async function addToCart(productId) {
  if (!getUser()) {
    window.location.href = 'login.html';
    return;
  }
  try {
    await api('/cart/items', { method: 'POST', body: { productId, quantity: 1 } });
    updateCartCount();
    alert('Добавлено в корзину');
  } catch (e) {
    alert(e.message);
  }
}

document.getElementById('apply-filters').addEventListener('click', () => loadProducts(1));
document.getElementById('search').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') loadProducts(1);
});

loadCategories();
loadProducts();
