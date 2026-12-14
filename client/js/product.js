const params = new URLSearchParams(window.location.search);
const id = params.get('id');

async function loadProduct() {
  const el = document.getElementById('product-detail');
  if (!id) {
    el.innerHTML = '<p class="error">Товар не указан</p>';
    return;
  }
  try {
    const res = await api(`/products/${id}`);
    const p = res.data;
    const img = p.imageUrl
      ? p.imageUrl.startsWith('http')
        ? p.imageUrl
        : `http://localhost:3000${p.imageUrl}`
      : 'https://placehold.co/500x400/1a2332/8b9bb4?text=No+Image';

    el.innerHTML = `
      <div>
        <img src="${img}" alt="${p.name}" />
      </div>
      <div>
        <h1>${p.name}</h1>
        <p class="meta">${p.category?.name || 'Без категории'}</p>
        <div class="price">${Number(p.price).toLocaleString('ru-RU')} ₽</div>
        <p>${p.description || ''}</p>
        <p style="margin:1rem 0;color:var(--muted)">В наличии: ${p.stock} шт.</p>
        <button class="btn" onclick="addToCart('${p.id}')" ${p.stock < 1 ? 'disabled' : ''}>
          ${p.stock < 1 ? 'Нет в наличии' : 'В корзину'}
        </button>
      </div>
    `;
  } catch (e) {
    el.innerHTML = `<p class="error">${e.message}</p>`;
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

loadProduct();
