if (!getUser()) {
  window.location.href = 'login.html';
}

async function loadCart() {
  try {
    const res = await api('/cart');
    const { items, total } = res.data;
    const container = document.getElementById('cart-items');
    const summary = document.getElementById('cart-summary');
    const empty = document.getElementById('cart-empty');

    if (!items.length) {
      container.innerHTML = '';
      summary.classList.add('hidden');
      empty.classList.remove('hidden');
      return;
    }
    empty.classList.add('hidden');
    summary.classList.remove('hidden');
    document.getElementById('cart-total').textContent = Number(total).toLocaleString('ru-RU');

    container.innerHTML = items
      .map((item) => {
        const img = item.product.imageUrl
          ? item.product.imageUrl.startsWith('http')
            ? item.product.imageUrl
            : `http://localhost:3000${item.product.imageUrl}`
          : 'https://placehold.co/64x64/1a2332/8b9bb4?text=?';
        return `
        <div class="cart-item">
          <img src="${img}" alt="" />
          <div class="info">
            <strong>${item.product.name}</strong>
            <div>${Number(item.product.price).toLocaleString('ru-RU')} ₽ × ${item.quantity}</div>
          </div>
          <div class="qty">
            <button class="btn btn-sm" onclick="changeQty('${item.productId}', ${item.quantity - 1})">−</button>
            <span>${item.quantity}</span>
            <button class="btn btn-sm" onclick="changeQty('${item.productId}', ${item.quantity + 1})">+</button>
            <button class="btn btn-sm btn-danger" onclick="removeItem('${item.productId}')">×</button>
          </div>
        </div>
      `;
      })
      .join('');
  } catch (e) {
    console.error(e);
  }
}

async function changeQty(productId, quantity) {
  if (quantity < 1) return removeItem(productId);
  try {
    await api(`/cart/items/${productId}`, { method: 'PUT', body: { quantity } });
    loadCart();
    updateCartCount();
  } catch (e) {
    alert(e.message);
  }
}

async function removeItem(productId) {
  try {
    await api(`/cart/items/${productId}`, { method: 'DELETE' });
    loadCart();
    updateCartCount();
  } catch (e) {
    alert(e.message);
  }
}

document.getElementById('checkout-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target;
  const errEl = document.getElementById('checkout-error');
  errEl.classList.add('hidden');
  try {
    await api('/orders', {
      method: 'POST',
      body: {
        address: form.address.value,
        phone: form.phone.value || undefined,
      },
    });
    alert('Заказ оформлен!');
    window.location.href = 'orders.html';
  } catch (err) {
    errEl.textContent = err.message;
    errEl.classList.remove('hidden');
  }
});

loadCart();
