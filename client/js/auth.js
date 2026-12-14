function getUser() {
  try {
    return JSON.parse(localStorage.getItem('user') || 'null');
  } catch {
    return null;
  }
}

function setAuth(token, user) {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = 'index.html';
}

function updateNav() {
  const user = getUser();
  const loginEl = document.getElementById('nav-login');
  const logoutEl = document.getElementById('nav-logout');
  const ordersEl = document.getElementById('nav-orders');
  const adminEl = document.getElementById('nav-admin');

  if (user) {
    if (loginEl) loginEl.classList.add('hidden');
    if (logoutEl) {
      logoutEl.classList.remove('hidden');
      logoutEl.onclick = logout;
    }
    if (ordersEl) ordersEl.classList.remove('hidden');
    if (adminEl && user.role === 'ADMIN') adminEl.classList.remove('hidden');
  } else {
    if (loginEl) loginEl.classList.remove('hidden');
    if (logoutEl) logoutEl.classList.add('hidden');
    if (ordersEl) ordersEl.classList.add('hidden');
    if (adminEl) adminEl.classList.add('hidden');
  }
}

async function updateCartCount() {
  const badge = document.getElementById('cart-count');
  if (!badge || !getUser()) {
    if (badge) badge.textContent = '0';
    return;
  }
  try {
    const res = await api('/cart');
    const count = (res.data.items || []).reduce((s, i) => s + i.quantity, 0);
    badge.textContent = String(count);
  } catch {
    badge.textContent = '0';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  updateNav();
  updateCartCount();
});

window.getUser = getUser;
window.setAuth = setAuth;
window.logout = logout;
window.updateNav = updateNav;
window.updateCartCount = updateCartCount;
