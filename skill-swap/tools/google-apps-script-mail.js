// SkillSwap: отправка писем через Google Apps Script (бесплатно, с вашего Gmail, до 100 писем в день)
// 1. Откройте https://script.google.com → «Новый проект»
// 2. Удалите всё и вставьте этот код
// 3. В строке SECRET придумайте длинный пароль (только буквы и цифры)
// 4. «Развернуть» → «Новое развертывание» → тип «Веб-приложение»
//    Запуск от имени: «Я»,  Кто имеет доступ: «Все»  → «Развернуть» → разрешите доступ к Gmail
// 5. Скопируйте URL веб-приложения (заканчивается на /exec)
// 6. На Render добавьте: GAS_MAIL_URL = этот URL, GAS_MAIL_SECRET = ваш SECRET

const SECRET = 'ZAMENI_NA_SVOY_DLINNIY_PAROL';

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.secret !== SECRET) return ContentService.createTextOutput('forbidden');
    MailApp.sendEmail({
      to: d.to,
      subject: d.subject,
      body: d.text,
      htmlBody: d.html,
      name: 'SkillSwap',
    });
    return ContentService.createTextOutput('ok');
  } catch (err) {
    return ContentService.createTextOutput('error: ' + err.message);
  }
}

// Для проверки: выберите эту функцию вверху и нажмите «Выполнить». Письмо придёт вам самим
function testMail() {
  MailApp.sendEmail(Session.getActiveUser().getEmail(), 'SkillSwap test', 'Почта работает ✅');
}
