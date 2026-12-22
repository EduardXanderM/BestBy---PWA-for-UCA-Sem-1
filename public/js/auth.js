if (localStorage.getItem('token')) {
  location.replace('app.html');
}

const form = document.getElementById('auth-form');
const title = document.getElementById('auth-title');
const nameField = document.getElementById('name-field');
const nameInput = document.getElementById('name');
const passwordInput = document.getElementById('password');
const submitBtn = document.getElementById('auth-submit');
const switchBtn = document.getElementById('switch-btn');
const switchText = document.getElementById('switch-text');
const errorBox = document.getElementById('auth-error');

let mode = 'login'; // Login or register

function showError(msg) {
  errorBox.textContent = msg;
  errorBox.hidden = !msg;
}

function setMode(next) {
  mode = next;
  const isLogin = mode === 'login';
  title.textContent = isLogin ? 'Log in' : 'Create account';
  submitBtn.textContent = isLogin ? 'Log in' : 'Register';
  switchText.textContent = isLogin ? 'No account yet?' : 'Already have an account?';
  switchBtn.textContent = isLogin ? 'Register' : 'Log in';
  nameField.hidden = isLogin;
  passwordInput.autocomplete = isLogin ? 'current-password' : 'new-password';
  showError('');
}

switchBtn.addEventListener('click', () => setMode(mode === 'login' ? 'register' : 'login'));

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  showError('');

  const email = document.getElementById('email').value.trim();
  const password = passwordInput.value;
  const name = nameInput.value.trim();

  if (!email || !password) return showError('Enter your email and password.');
  if (mode === 'register') {
    if (!name) return showError('Enter your name.');
    if (password.length < 6) return showError('Password must be at least 6 characters.');
  }

  submitBtn.disabled = true;
  try {
    const res = await fetch(`/api/auth/${mode}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(mode === 'login' ? { email, password } : { name, email, password })
    });
    const data = await res.json();
    if (!res.ok) return showError(data.error || 'Something went wrong.');

    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    location.replace('app.html');
  } catch (err) {
    showError("Can't reach the server. You need internet for your first login.");
  } finally {
    submitBtn.disabled = false;
  }
});