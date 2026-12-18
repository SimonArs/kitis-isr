<?php
require __DIR__ . '/db.php';
requireLogin(); // готово: без входа страница закрыта

$ROOMS = ['104', '105', '201', '403', '109м'];
$errors = [];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $room    = $_POST['room'] ?? '';
    $date    = $_POST['date'] ?? '';
    $pair    = (int)($_POST['pair'] ?? 0);
    $purpose = trim($_POST['purpose'] ?? '');

    $d = DateTime::createFromFormat('Y-m-d', $date);
    if (!in_array($room, $ROOMS, true)) $errors[] = 'Выберите аудиторию';

    if (!$d || $d->format('Y-m-d') !== $date)
      $errors[] = 'Укажите дату';
    elseif ($date < date('Y-m-d'))
      $errors[] = 'Дата не может быть в прошлом';

    if ($pair < 1 || $pair > 6) $errors[] = 'Выберите пару';
    if (!preg_match('/^.{1,255}$/us', $purpose)) $errors[] = 'Напишите цель (до 255 символов)';

    if (!$errors) {
        $stmt = $pdo->prepare('INSERT INTO bookings (user_id, room, date, pair, purpose) VALUES (?, ?, ?, ?, ?)');
        $stmt->execute([$_SESSION['user_id'], $room, $date, $pair, $purpose]);
        header('Location: index.php');
        exit;
    }
}

$stmt = $pdo->prepare('SELECT * FROM bookings WHERE user_id = ? ORDER BY created_at DESC');
$stmt->execute([$_SESSION['user_id']]);
$bookings = $stmt->fetchAll();

$STATUS_RU = ['new' => 'новая', 'approved' => 'подтверждена', 'rejected' => 'отклонена'];
?>
<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Мои заявки · КИТиС-ДЭ</title>
<link rel="stylesheet" href="style.css">
</head>
<body>
<main>
<h1>Бронирование аудитории</h1>
<p>Привет, <?= e($_SESSION['fio'] ?? '') ?>!
  <?php if (($_SESSION['role'] ?? '') === 'admin'): ?><a href="admin.php">Админка</a> · <?php endif; ?>
  <a href="logout.php">Выйти</a></p>

<h2>Новая заявка</h2>
<form method="post" novalidate>
  <label>Аудитория
    <select name="room">
      <?php foreach ($ROOMS as $r): ?><option value="<?= e($r) ?>"><?= e($r) ?></option><?php endforeach; ?>
    </select>
  </label>
  <label>Дата <input name="date" type="date"></label>
  <label>Пара
    <select name="pair">
      <?php for ($i = 1; $i <= 6; $i++): ?><option value="<?= $i ?>"><?= $i ?></option><?php endfor; ?>
    </select>
  </label>
  <label>Цель <input name="purpose" placeholder="Например: репетиция защиты проекта"></label>
  <button>Отправить заявку</button>
  <p class="err"><?= e(implode(' · ', $errors)) ?></p>
</form>

<h2>Мои заявки</h2>
<?php if (!$bookings): ?><p>Заявок пока нет</p><?php endif; ?>
<div class="scroll">
<table>
  <thead><tr><th>Аудитория</th><th>Дата</th><th>Пара</th><th>Цель</th><th>Статус</th><th>Причина</th></tr></thead>
  <tbody>
  <?php foreach ($bookings as $b): ?>
    <tr>
      <td><?= e($b['room']) ?></td>
      <td><?= e($b['date']) ?></td>
      <td><?= e($b['pair']) ?></td>
      <td><?= e($b['purpose']) ?></td>
      <td><?= e($STATUS_RU[$b['status']] ?? $b['status']) ?></td>
      <td><?= e($b['reason'] ?? '') ?></td>
    </tr>
  <?php endforeach; ?>
  </tbody>
</table>
</div>
</main>
</body>
</html>
