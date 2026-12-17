const DATA_URL = '../../data/schedule.json';
const statusEl = document.getElementById('status');
const retryEl = document.getElementById('retry');
const appEl = document.getElementById('app');
let lastUrl = DATA_URL;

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

async function loadSchedule(url) {
  lastUrl = url;
  statusEl.textContent = 'Загрузка…';
  retryEl.hidden = true;
  appEl.innerHTML = '';

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const data = await response.json();

    const hasLessons = data.days.some(function (day) { return day.lessons.length > 0; });
    if (!hasLessons)
      statusEl.textContent = 'Пар нет';
    else {
      const monday = data.days[0];
      appEl.innerHTML = '<h2 class="day-title">' + monday.weekday + '</h2>' + monday.lessons.map(cardHtml).join('');
      statusEl.textContent = 'Готово';
    }
  }
  catch (e) {
    statusEl.textContent = 'Не удалось загрузить расписание';
    retryEl.hidden = false;
  }
}

retryEl.addEventListener('click', function () { loadSchedule(lastUrl); });
loadSchedule(DATA_URL);