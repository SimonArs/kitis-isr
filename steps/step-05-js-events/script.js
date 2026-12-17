const FAV_KEY = 'kitis-de:fav';
const GROUP = 'ИСр24-1';
const dayBtns = document.querySelectorAll('.day-btn');
const favBtn = document.getElementById('fav-btn');
const timerE = document.getElementById('timer');
const isNow = new URLSearchParams(location.search).get('now');
const ofs = isNow ? new Date(isNow) - new Date() : 0;
let shownDay = 0;

function getNow() {
  return new Date(Date.now() + ofs);
}

function cardHtml(lesson) {
  const room = lesson.room === null ? 'Дистант' : 'ауд. ' + lesson.room;

  return '<div class="lesson-card" style="--subject-color:' + lesson.color + '">' +
    '<span class="lesson-num">' + lesson.badge + '</span>' +
    '<div>' +
      '<div class="lesson-subject">' + lesson.subject + '</div>' +
      '<div class="lesson-meta">' + lesson.start + '–' + lesson.end + ' · ' + lesson.teacher + ' · ' + room + '</div>' +
    '</div>' +
  '</div>';
}

function renderDay(dayIndex) {
  const app = document.getElementById('app');
  const day = SCHEDULE.days[dayIndex];

  if (!day)
    app.innerHTML = '<p class="empty">Пар нет</p>';
  else {
    const title = '<h2 class="day-title">' + day.weekday + '</h2>';
    app.innerHTML = title + (day.lessons.length ? day.lessons.map(cardHtml).join('') : '<p class="empty">Пар нет</p>');
  }
}

function selectDay(i) {
  shownDay = i;
  dayBtns.forEach(function (btn) { btn.classList.toggle('active', Number(btn.dataset.day) === i); });
  renderDay(i);
  tick();
}

function dateString(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return date.getFullYear() + '-' + month + '-' + day;
}

function timeOn(date, text) {
  const parts = text.split(':');
  const result = new Date(date);
  result.setHours(Number(parts[0]), Number(parts[1]), 0, 0);
  return result;
}

function tick() {
  const now = getNow();
  const day = SCHEDULE.days[shownDay];
  const cards = document.querySelectorAll('.lesson-card');

  timerE.textContent = '';
  cards.forEach(function (card) { card.classList.remove('current'); });

  if (day.date !== dateString(now)) return;

  day.lessons.forEach(function (lesson, i) {
    const start = timeOn(now, lesson.start);
    const end = timeOn(now, lesson.end);

    if (start <= now && now < end) {
      cards[i].classList.add('current');
      timerE.textContent = 'До конца пары: ' + Math.ceil((end - now) / 60000) + ' мин';
    }
  });
}

function showFavorite() {
  const isFav = localStorage.getItem(FAV_KEY) === GROUP;
  favBtn.setAttribute('aria-pressed', String(isFav));
  favBtn.textContent = isFav ? '★ В избранном' : '☆ В избранное';
}

dayBtns.forEach(function (btn) {
  btn.addEventListener('click', function () { selectDay(Number(btn.dataset.day)); });
});

favBtn.addEventListener('click', function () {
  localStorage.getItem(FAV_KEY) === GROUP ? localStorage.removeItem(FAV_KEY) : localStorage.setItem(FAV_KEY, GROUP);
  showFavorite();
});

let startDay = 0;
if (isNow) {
  let found = SCHEDULE.days.findIndex(function (day) { return day.date === dateString(getNow()); });
  if (found >= 0) startDay = found;
}

showFavorite();
selectDay(startDay);
setInterval(tick, 1000);