const USERS_KEY = 'kitis-de:users';
const SESSION_KEY = 'kitis-de:session';
const FIO_RE = /^[А-ЯЁа-яё]+(-[А-ЯЁа-яё]+)*( [А-ЯЁа-яё]+(-[А-ЯЁа-яё]+)*){1,2}$/;
const PHONE_RE = /^\+7\(\d{3}\)-\d{3}-\d{2}-\d{2}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASS_RE = /^(?=.*[A-Za-zА-Яа-яЁё])(?=.*\d).{8,}$/;

function showError(name, msg) {
  const el = document.querySelector('[data-error-for="' + name + '"]');
  if (el) el.textContent = msg;
}
function clearErrors(form) {
  form.querySelectorAll('[data-error-for]').forEach(function (el) { el.textContent = ''; });
}
function getUsers() {
  try { return JSON.parse(localStorage.getItem(USERS_KEY)) || []; } catch (e) { return []; }
}
function saveUsers(list) {
  localStorage.setItem(USERS_KEY, JSON.stringify(list));
}

function findUser(email) {
  return getUsers().find(function (u) { return u.email.toLowerCase() === email.toLowerCase(); });
}

document.getElementById('phone').addEventListener('input', function () {
  const v = this.value;
  const rest = /^(\+7|7|8)/.test(v) ? v.replace(/^(\+7|7|8)/, '') : v;
  const d = rest.replace(/\D/g, '').slice(0, 10);

  if (!d)
    this.value = (v === '7' || v === '8') ? '+7(' : '';
  else {
    let result = '+7(' + d.slice(0, 3);
    if (d.length > 3) result += ')-' + d.slice(3, 6);
    if (d.length > 6) result += '-' + d.slice(6, 8);
    if (d.length > 8) result += '-' + d.slice(8, 10);
    this.value = result;
  }
});

document.getElementById('reg-form').addEventListener('submit', function (e) {
  e.preventDefault();
  clearErrors(this);

  const success = document.getElementById('reg-success');
  success.textContent = '';

  const fio = document.getElementById('fio').value.trim();
  const phone = document.getElementById('phone').value;
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;
  const password2 = document.getElementById('password2').value;
  let valid = true;

  function fail(name, msg) {
    showError(name, msg);
    valid = false;
  }

  if (!FIO_RE.test(fio)) fail('fio', 'Введите 2–3 слова русскими буквами');

  if (!PHONE_RE.test(phone)) fail('phone', 'Введите номер полностью: +7(XXX)-XXX-XX-XX');

  if (!EMAIL_RE.test(email))
    fail('email', 'Введите e-mail вида you@example.com');
  else if(findUser(email))
    fail('email', 'Этот e-mail уже занят');

  if (!PASS_RE.test(password)) fail('password', 'Не короче 8 символов, нужны буквы и цифры');

  if (password2 !== password) fail('password2', 'Пароли не совпадают');

  if (valid) {
    const users = getUsers();
    users.push({ fio: fio, phone: phone, email: email, password: password });
    saveUsers(users);
    this.reset();
    success.textContent = 'Готово! Теперь войди';
  }
});

document.getElementById('login-form').addEventListener('submit', function (e) {
  e.preventDefault();

  const message = document.getElementById('login-error');
  message.className = 'field-error';
  message.textContent = '';

  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  const user = findUser(email);

  if (!user || user.password !== password)
    message.textContent = 'Неверный e-mail или пароль';
  else {
    localStorage.setItem(SESSION_KEY, JSON.stringify({ email: user.email }));
    message.className = 'success';
    message.textContent = 'Вход выполнен';
    this.reset();
  }
});
