const USERS_KEY = 'kitis-de:users';
const SESSION_KEY = 'kitis-de:session';
const BOOKINGS_KEY = 'kitis-de:bookings';
const STATUS = { new: 'новая', approved: 'подтверждена', rejected: 'отклонена' };

const $ = function (id) { return document.getElementById(id); };
function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch (e) { return fallback; }
}
function save(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
function findUser(email) {
  return load(USERS_KEY, []).find(function (u) { return u.email.toLowerCase() === email.toLowerCase(); });
}
function currentUser() {
  const session = load(SESSION_KEY, null);
  return session ? findUser(session.email) : null;
}
function today() {
  const d = new Date();
  return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

$('reg-form').phone.addEventListener('input', function () {
  let value = this.value;
  const d = value.replace(/^(\+7|7|8)/, '').replace(/\D/g, '').slice(0, 10);

  if (!d) {
    this.value = (value === '7' || value === '8') ? '+7(' : '';
    return;
  }

  let r = '+7(' + d.slice(0, 3);
  if (d.length > 3) r += ')-' + d.slice(3, 6);
  if (d.length > 6) r += '-' + d.slice(6, 8);
  if (d.length > 8) r += '-' + d.slice(8);
  this.value = r;
});

$('reg-form').addEventListener('submit', function (e) {
  e.preventDefault();
  const f = this.elements;
  const user = { fio: f.fio.value.trim(), phone: f.phone.value, email: f.email.value.trim(), password: f.password.value, role: 'student' };
  const errors = {};

  if (!/^[А-ЯЁа-яё]+(-[А-ЯЁа-яё]+)*( [А-ЯЁа-яё]+(-[А-ЯЁа-яё]+)*){1,2}$/.test(user.fio)) errors.fio = 'Введите 2–3 слова русскими буквами';
  if (!/^\+7\(\d{3}\)-\d{3}-\d{2}-\d{2}$/.test(user.phone)) errors.phone = 'Введите номер полностью';

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user.email))
    errors.email = 'Неверный формат e-mail';
  else if (findUser(user.email))
    errors.email = 'Этот e-mail уже занят';

  if (!/^(?=.*[A-Za-zА-Яа-яЁё])(?=.*\d).{8,}$/.test(user.password)) errors.password = 'Не короче 8 символов, буквы и цифры';
  if (f.password2.value !== user.password) errors.password2 = 'Пароли не совпадают';

  this.querySelectorAll('[data-for]').forEach(function (el) { el.textContent = errors[el.dataset.for] || ''; });
  $('reg-success').textContent = '';
  if (Object.keys(errors).length) return;

  save(USERS_KEY, load(USERS_KEY, []).concat(user));
  this.reset();
  $('reg-success').textContent = 'Готово! Теперь войди';
});

$('login-form').addEventListener('submit', function (e) {
  e.preventDefault();
  const user = findUser(this.elements.email.value.trim());
  if (!user || user.password !== this.elements.password.value)
    $('login-error').textContent = 'Неверный e-mail или пароль';
  else {
    save(SESSION_KEY, { email: user.email });
    this.reset();
    render();
  }
});

$('logout').addEventListener('click', function () {
  localStorage.removeItem(SESSION_KEY);
  render();
});

$('booking-form').addEventListener('submit', function (e) {
  e.preventDefault();
  const user = currentUser();
  if (!user) return render();

  const f = this.elements;
  const room = f.room.value, date = f.date.value, pair = f.pair.value, purpose = f.purpose.value.trim();

  let error = '';
  if (!room || !date || !pair || !purpose)
    error = 'Заполните все поля';
  else if (date < today()) 
    error = 'Дата не может быть в прошлом';

  $('booking-error').textContent = error;
  if (error) return;

  const list = load(BOOKINGS_KEY, []);
  list.push({ id: Date.now(), email: user.email, room: room, date: date, pair: Number(pair), purpose: purpose, status: 'new', reason: '' });
  save(BOOKINGS_KEY, list);
  this.reset();
  render();
});

function setStatus(id, status, reason) {
  const user = currentUser();
  if (!user || user.role !== 'admin') return render();

  const list = load(BOOKINGS_KEY, []);
  const b = list.find(function (x) { return x.id === id; });

  let error = '';
  if (!b || b.status !== 'new')
    error = 'Эта заявка уже обработана';
  else if (status === 'rejected' && !reason)
    error = 'Укажите причину отказа';
  else if (status === 'approved' && list.some(function (x) { return x.id !== id && x.status === 'approved' && x.room === b.room && x.date === b.date && x.pair === b.pair; }))
    error = b.room + ' уже занята на ' + b.date.slice(8) + '.' + b.date.slice(5, 7) + ', ' + b.pair + ' пара';

  if (!error) {
    b.status = status;
    b.reason = status === 'rejected' ? reason : '';
    save(BOOKINGS_KEY, list);
    render();
  }

  $('admin-error').textContent = error;
}

function add(parent, tag, text, cls) {
  const el = document.createElement(tag);
  if (text) el.textContent = text;
  if (cls) el.className = cls;
  parent.appendChild(el);
  return el;
}

function renderCard(b, isAdmin) {
  const card = add($('list'), 'div', '', 'card');
  add(card, 'span', STATUS[b.status], 'badge ' + b.status);
  add(card, 'div', 'Аудитория ' + b.room + ' · ' + b.date.split('-').reverse().join('.') + ' · ' + b.pair + ' пара');
  add(card, 'div', 'Цель: ' + b.purpose);
  if (b.reason) add(card, 'div', 'Причина отказа: ' + b.reason);
  if (!isAdmin) return;

  const author = findUser(b.email);
  add(card, 'div', 'Автор: ' + (author ? author.fio : '—') + ', ' + b.email);
  if (b.status !== 'new') return;

  const reason = add(card, 'input');
  reason.placeholder = 'Причина отказа';
  add(card, 'button', 'Подтвердить').onclick = function () { setStatus(b.id, 'approved', ''); };
  add(card, 'button', 'Отклонить').onclick = function () { setStatus(b.id, 'rejected', reason.value.trim()); };
}

function render() {
  const user = currentUser();
  $('auth').hidden = !!user;
  $('cabinet').hidden = !user;
  $('list').textContent = '';
  $('admin-error').textContent = '';
  $('login-error').textContent = '';
  if (!user) return;

  const isAdmin = user.role === 'admin';
  $('who').textContent = user.fio + (isAdmin ? ' (админ)' : ' (студент)');
  $('new-booking').hidden = isAdmin;
  $('list-title').textContent = isAdmin ? 'Все заявки' : 'Мои заявки';

  const list = load(BOOKINGS_KEY, []).filter(function (b) { return isAdmin || b.email === user.email; });
  if (!list.length) add($('list'), 'p', 'Заявок пока нет');
  list.forEach(function (b) { renderCard(b, isAdmin); });
}

$('booking-form').elements.date.min = today();
render();