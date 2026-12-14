if (!getUser()) {
  window.location.href = 'login.html';
}

const statusLabels = {
  PENDING: 'Ожидает',
  CONFIRMED: 'Подтверждён',
  SHIPPED: 'Отправлен',
  DELIVERED: 'Доставлен',
  CANCELLED: 'Отменён',
};

async function loadOrders() {
  try {
    const res = await api('/orders/my');
    const orders = res.data || [];
    const list = document.getElementById('orders-list');
    const empty = document.getElementById('orders-empty');

    if (!orders.length) {
      list.innerHTML = '';
      empty.classList.remove('hidden');
      return;
    }
    empty.classList.add('hidden');

    list.innerHTML = orders
      .map(
        (o) => `
      <div class="order-card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem">
          <strong>Заказ ${o.id.slice(0, 8)}…</strong>
          <span class="status">${statusLabels[o.status] || o.status}</span>
        </div>
        <div style="color:var(--muted);font-size:0.9rem;margin-top:0.35rem">
          ${new Date(o.createdAt).toLocaleString('ru-RU')} · ${Number(o.total).toLocaleString('ru-RU')} ₽
        </div>
        <div style="margin-top:0.35rem">${o.address}</div>
        <div class="order-items">
          ${(o.items || [])
            .map((i) => `${i.product?.name || 'Товар'} × ${i.quantity}`)
            .join(', ')}
        </div>
      </div>
    `
      )
      .join('');
  } catch (e) {
    console.error(e);
  }
}

loadOrders();
