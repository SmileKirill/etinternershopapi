if (getUser()) {
  window.location.href = 'index.html';
}

document.querySelectorAll('.tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach((t) => t.classList.remove('active'));
    tab.classList.add('active');
    const isLogin = tab.dataset.tab === 'login';
    document.getElementById('login-form').classList.toggle('hidden', !isLogin);
    document.getElementById('register-form').classList.toggle('hidden', isLogin);
  });
});

document.getElementById('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target;
  const errEl = document.getElementById('login-error');
  errEl.classList.add('hidden');
  try {
    const res = await api('/auth/login', {
      method: 'POST',
      body: {
        email: form.email.value,
        password: form.password.value,
      },
    });
    setAuth(res.data.token, res.data.user);
    window.location.href = 'index.html';
  } catch (err) {
    errEl.textContent = err.message;
    errEl.classList.remove('hidden');
  }
});

document.getElementById('register-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target;
  const errEl = document.getElementById('register-error');
  errEl.classList.add('hidden');
  try {
    const res = await api('/auth/register', {
      method: 'POST',
      body: {
        name: form.name.value,
        email: form.email.value,
        password: form.password.value,
      },
    });
    setAuth(res.data.token, res.data.user);
    window.location.href = 'index.html';
  } catch (err) {
    errEl.textContent = err.message;
    errEl.classList.remove('hidden');
  }
});
