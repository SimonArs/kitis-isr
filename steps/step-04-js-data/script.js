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

renderDay(0);