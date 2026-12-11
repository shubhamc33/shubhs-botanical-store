const loginForm = document.getElementById('loginForm');
if (loginForm) {
  loginForm.addEventListener('submit', async e => {
    e.preventDefault();
    const message = document.getElementById('loginMessage');
    message.textContent = 'Signing you in…';
    message.classList.remove('error');
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    try {
      const data = await api('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      setSession(data);
      const next = new URLSearchParams(location.search).get('next');
      location.href = (next && /^[a-z0-9-]+\.html$/i.test(next))
        ? next
        : (data.user.role === 'admin' ? 'admin.html' : 'index.html');
    } catch (error) {
      if (error.offline) {
        const users = JSON.parse(localStorage.getItem('shubhsDemoUsers') || '[]');
        const found = users.find(u => u.email.toLowerCase() === email.toLowerCase());
        const demoUser = found || { name: email.split('@')[0], email, role: 'customer' };
        setSession({ token: 'demo-' + Date.now(), user: demoUser });
        const next = new URLSearchParams(location.search).get('next');
        location.href = (next && /^[a-z0-9-]+\.html$/i.test(next)) ? next : 'index.html';
        return;
      }
      message.textContent = error.message;
      message.classList.add('error');
    }
  });
}

const registerForm = document.getElementById('registerForm');
if (registerForm) {
  registerForm.addEventListener('submit', async e => {
    e.preventDefault();
    const message = document.getElementById('registerMessage');
    message.textContent = 'Creating your account…';
    message.classList.remove('error');
    const name = document.getElementById('registerName').value.trim();
    const email = document.getElementById('registerEmail').value.trim();
    const phone = document.getElementById('registerPhone').value.trim();
    const password = document.getElementById('registerPassword').value;
    try {
      const data = await api('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, phone, password })
      });
      setSession(data);
      location.href = 'index.html';
    } catch (error) {
      if (error.offline) {
        const users = JSON.parse(localStorage.getItem('shubhsDemoUsers') || '[]');
        const user = { name, email, phone, role: 'customer' };
        users.push(user);
        localStorage.setItem('shubhsDemoUsers', JSON.stringify(users));
        setSession({ token: 'demo-' + Date.now(), user });
        location.href = 'index.html';
        return;
      }
      message.textContent = error.message;
      message.classList.add('error');
    }
  });
}
