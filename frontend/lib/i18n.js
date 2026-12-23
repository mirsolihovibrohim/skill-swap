'use client';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';

export const LANGS = [['ru', 'RU'], ['uz', 'UZ'], ['en', 'EN']];

// Тексты интерфейса. {name} заменяется значением
const dict = {
  ru: {
    'nav.admin': 'Админка', 'nav.logout': 'Выйти', 'nav.login': 'Войти', 'nav.register': 'Регистрация',
    'home.title1': 'Обменивайся', 'home.title2': 'навыками,', 'home.title3': 'а не деньгами',
    'home.sub': 'Ты знаешь английский, а хочешь освоить монтаж? Найди того, кто научит тебя в обмен на твои знания.',
    'home.cta': 'Начать бесплатно',
    'home.s1t': 'Расскажи о себе', 'home.s1': 'Укажи, что умеешь и чему хочешь научиться.',
    'home.s2t': 'Найди партнёра', 'home.s2': 'Ищи людей по навыкам и отправляй заявку на обмен.',
    'home.s3t': 'Учитесь вместе', 'home.s3': 'Ты учишь его, он учит тебя. Без денег.',
    'auth.registerTitle': 'Создать аккаунт', 'auth.loginTitle': 'С возвращением',
    'auth.name': 'Имя', 'auth.email': 'Email', 'auth.password': 'Пароль', 'auth.forgot': 'Забыли пароль?',
    'auth.wait': 'Подождите...', 'auth.registerBtn': 'Зарегистрироваться', 'auth.loginBtn': 'Войти',
    'auth.haveAccount': 'Уже есть аккаунт?', 'auth.noAccount': 'Нет аккаунта?',
    'verify.title': 'Подтверди email', 'verify.sent': 'Мы отправили 6-значный код на', 'verify.spam': 'Проверь также папку «Спам».',
    'verify.noEmail': 'Не указан email. Вернись на страницу регистрации.', 'verify.checking': 'Проверяем...',
    'verify.confirm': 'Подтвердить', 'verify.resend': 'Отправить код повторно', 'verify.resent': 'Новый код отправлен',
    'forgot.title': 'Забыли пароль?', 'forgot.sub': 'Введи email. Мы пришлём код в привязанный Telegram или на почту.',
    'forgot.sending': 'Отправляем...', 'forgot.getCode': 'Получить код', 'forgot.back': 'Вернуться ко входу',
    'forgot.newTitle': 'Новый пароль', 'forgot.code': 'Код из сообщения', 'forgot.newPass': 'Новый пароль',
    'forgot.repeat': 'Повтори пароль', 'forgot.rules': 'Минимум 8 символов, буква и цифра.',
    'forgot.saving': 'Сохраняем...', 'forgot.change': 'Сменить пароль', 'forgot.again': 'Отправить код заново',
    'common.mismatch': 'Пароли не совпадают', 'common.loading': 'Загрузка...', 'common.find': 'Найти',
    'common.back': 'Назад', 'common.next': 'Вперёд', 'common.save': 'Сохранить', 'common.saved': 'Сохранено',
    'cab.hello': 'Привет, {name}!', 'cab.skills': 'Мои навыки', 'cab.people': 'Найти людей', 'cab.swaps': 'Заявки и чат', 'cab.profile': 'Профиль',
    'lvl.beginner': 'новичок', 'lvl.intermediate': 'средний', 'lvl.advanced': 'продвинутый',
    'skills.empty': 'Пока пусто. Добавь первый навык.', 'skills.placeholder': 'Например: Английский, Монтаж видео',
    'skills.offer': 'Умею', 'skills.want': 'Хочу выучить', 'skills.add': 'Добавить', 'skills.delete': 'Удалить',
    'people.search': 'Найти по имени или навыку, например «английский»', 'people.none': 'Никого не нашли. Попробуй другой запрос.',
    'people.noBio': 'Пока ничего о себе не рассказал', 'people.propose': 'Предложить обмен',
    'req.teach': 'Я научу', 'req.learn': 'Хочу научиться', 'req.message': 'Сообщение', 'req.placeholder': 'Привет! Давай обменяемся',
    'req.send': 'Отправить заявку', 'req.sent': 'Заявка отправлена!',
    'swaps.empty': 'Заявок пока нет. Найди человека во вкладке «Найти людей» и предложи обмен.',
    'swaps.incoming': 'Входящая от', 'swaps.outgoing': 'Ваша заявка для', 'swaps.youTeach': 'Ты учишь:', 'swaps.youLearn': 'Тебя учат:',
    'swaps.accept': 'Принять', 'swaps.reject': 'Отклонить', 'swaps.hideChat': 'Скрыть чат', 'swaps.openChat': 'Открыть чат',
    'st.pending': 'ожидает', 'st.accepted': 'принята', 'st.rejected': 'отклонена',
    'chat.empty': 'Напиши первое сообщение и договоритесь о времени занятия', 'chat.placeholder': 'Сообщение...', 'chat.send': 'Отправить',
    'profile.about': 'О себе', 'pass.title': 'Сменить пароль', 'pass.current': 'Текущий пароль', 'pass.new': 'Новый пароль',
    'pass.repeat': 'Повтори новый пароль', 'pass.done': 'Пароль изменён. На других устройствах нужно войти заново',
    'tg.title': 'Telegram-уведомления', 'tg.linked': 'Telegram привязан ✅', 'tg.unlink': 'Отвязать',
    'tg.codeInfo': 'Код действует 10 минут. Отправь боту:', 'tg.open': 'Открыть @{bot} и привязать автоматически',
    'tg.check': 'Я отправил код, проверить', 'tg.about': 'Получай заявки на обмен в Telegram и принимай их одной кнопкой. Сюда же придёт код, если забудешь пароль.',
    'tg.getCode': 'Получить код',
    'admin.title': 'Админ-панель', 'admin.users': 'пользователей', 'admin.blocked': 'заблокировано', 'admin.admins': 'админов',
    'admin.search': 'Поиск по имени или email', 'admin.none': 'Никого не найдено', 'admin.name': 'Имя', 'admin.role': 'Роль',
    'admin.status': 'Статус', 'admin.isBlocked': 'заблокирован', 'admin.isActive': 'активен', 'admin.unblock': 'Разблокировать',
    'admin.block': 'Заблокировать', 'admin.unadmin': 'Снять админа', 'admin.makeAdmin': 'Сделать админом',
    'nf.text': 'Такой страницы нет.', 'nf.home': 'На главную',
  },
  uz: {
    'nav.admin': 'Admin panel', 'nav.logout': 'Chiqish', 'nav.login': 'Kirish', 'nav.register': "Ro'yxatdan o'tish",
    'home.title1': 'Pul emas,', 'home.title2': "ko'nikmalar", 'home.title3': 'bilan almashing',
    'home.sub': "Ingliz tilini bilasizu, montajni o'rganmoqchimisiz? Bilimingiz evaziga sizni o'rgatadigan odamni toping.",
    'home.cta': 'Bepul boshlash',
    'home.s1t': "O'zingiz haqingizda", 'home.s1': "Nimani bilishingiz va nimani o'rganmoqchiligingizni yozing.",
    'home.s2t': 'Sherik toping', 'home.s2': "Odamlarni ko'nikmalar bo'yicha qidiring va almashuv taklifini yuboring.",
    'home.s3t': "Birga o'rganing", 'home.s3': "Siz uni o'rgatasiz, u sizni. Pulsiz.",
    'auth.registerTitle': 'Akkaunt yaratish', 'auth.loginTitle': 'Xush kelibsiz',
    'auth.name': 'Ism', 'auth.email': 'Email', 'auth.password': 'Parol', 'auth.forgot': 'Parolni unutdingizmi?',
    'auth.wait': 'Kuting...', 'auth.registerBtn': "Ro'yxatdan o'tish", 'auth.loginBtn': 'Kirish',
    'auth.haveAccount': 'Akkauntingiz bormi?', 'auth.noAccount': "Akkauntingiz yo'qmi?",
    'verify.title': 'Emailni tasdiqlang', 'verify.sent': '6 xonali kod yuborildi:', 'verify.spam': "«Spam» papkasini ham tekshiring.",
    'verify.noEmail': "Email ko'rsatilmagan. Ro'yxatdan o'tish sahifasiga qayting.", 'verify.checking': 'Tekshirilmoqda...',
    'verify.confirm': 'Tasdiqlash', 'verify.resend': 'Kodni qayta yuborish', 'verify.resent': 'Yangi kod yuborildi',
    'forgot.title': 'Parolni unutdingizmi?', 'forgot.sub': "Emailingizni kiriting. Kod ulangan Telegram'ga yoki pochtaga keladi.",
    'forgot.sending': 'Yuborilmoqda...', 'forgot.getCode': 'Kod olish', 'forgot.back': 'Kirish sahifasiga qaytish',
    'forgot.newTitle': 'Yangi parol', 'forgot.code': 'Xabardagi kod', 'forgot.newPass': 'Yangi parol',
    'forgot.repeat': 'Parolni takrorlang', 'forgot.rules': 'Kamida 8 belgi, harf va raqam.',
    'forgot.saving': 'Saqlanmoqda...', 'forgot.change': "Parolni o'zgartirish", 'forgot.again': 'Kodni qayta yuborish',
    'common.mismatch': 'Parollar mos kelmadi', 'common.loading': 'Yuklanmoqda...', 'common.find': 'Qidirish',
    'common.back': 'Orqaga', 'common.next': 'Oldinga', 'common.save': 'Saqlash', 'common.saved': 'Saqlandi',
    'cab.hello': 'Salom, {name}!', 'cab.skills': "Ko'nikmalarim", 'cab.people': 'Odamlarni topish', 'cab.swaps': 'Takliflar va chat', 'cab.profile': 'Profil',
    'lvl.beginner': "boshlang'ich", 'lvl.intermediate': "o'rta", 'lvl.advanced': 'yuqori',
    'skills.empty': "Hozircha bo'sh. Birinchi ko'nikmani qo'shing.", 'skills.placeholder': 'Masalan: Ingliz tili, Video montaj',
    'skills.offer': 'Bilaman', 'skills.want': "O'rganmoqchiman", 'skills.add': "Qo'shish", 'skills.delete': "O'chirish",
    'people.search': "Ism yoki ko'nikma bo'yicha qidiring, masalan «ingliz»", 'people.none': 'Hech kim topilmadi. Boshqa so\'z bilan qidiring.',
    'people.noBio': "Hozircha o'zi haqida yozmagan", 'people.propose': 'Almashuv taklif qilish',
    'req.teach': "Men o'rgataman", 'req.learn': "O'rganmoqchiman", 'req.message': 'Xabar', 'req.placeholder': 'Salom! Keling, almashamiz',
    'req.send': 'Taklif yuborish', 'req.sent': 'Taklif yuborildi!',
    'swaps.empty': "Hozircha takliflar yo'q. «Odamlarni topish» bo'limida odam topib, almashuv taklif qiling.",
    'swaps.incoming': 'Kiruvchi taklif:', 'swaps.outgoing': 'Sizning taklifingiz:', 'swaps.youTeach': "Siz o'rgatasiz:", 'swaps.youLearn': "Sizni o'rgatadi:",
    'swaps.accept': 'Qabul qilish', 'swaps.reject': 'Rad etish', 'swaps.hideChat': 'Chatni yopish', 'swaps.openChat': 'Chatni ochish',
    'st.pending': 'kutilmoqda', 'st.accepted': 'qabul qilindi', 'st.rejected': 'rad etildi',
    'chat.empty': 'Birinchi xabarni yozing va dars vaqtini kelishib oling', 'chat.placeholder': 'Xabar...', 'chat.send': 'Yuborish',
    'profile.about': "O'zim haqimda", 'pass.title': "Parolni o'zgartirish", 'pass.current': 'Joriy parol', 'pass.new': 'Yangi parol',
    'pass.repeat': 'Yangi parolni takrorlang', 'pass.done': "Parol o'zgartirildi. Boshqa qurilmalarda qaytadan kirish kerak",
    'tg.title': 'Telegram bildirishnomalari', 'tg.linked': 'Telegram ulangan ✅', 'tg.unlink': 'Uzish',
    'tg.codeInfo': 'Kod 10 daqiqa amal qiladi. Botga yuboring:', 'tg.open': "@{bot} ni ochib, avtomatik ulash",
    'tg.check': 'Kodni yubordim, tekshirish', 'tg.about': "Almashuv takliflarini Telegram'da oling va bitta tugma bilan qabul qiling. Parolni unutsangiz, kod ham shu yerga keladi.",
    'tg.getCode': 'Kod olish',
    'admin.title': 'Admin panel', 'admin.users': 'foydalanuvchi', 'admin.blocked': 'bloklangan', 'admin.admins': 'admin',
    'admin.search': "Ism yoki email bo'yicha qidirish", 'admin.none': 'Hech kim topilmadi', 'admin.name': 'Ism', 'admin.role': 'Rol',
    'admin.status': 'Holat', 'admin.isBlocked': 'bloklangan', 'admin.isActive': 'faol', 'admin.unblock': 'Blokdan chiqarish',
    'admin.block': 'Bloklash', 'admin.unadmin': 'Adminlikni olish', 'admin.makeAdmin': 'Admin qilish',
    'nf.text': "Bunday sahifa yo'q.", 'nf.home': 'Bosh sahifa',
  },
  en: {
    'nav.admin': 'Admin', 'nav.logout': 'Log out', 'nav.login': 'Log in', 'nav.register': 'Sign up',
    'home.title1': 'Trade', 'home.title2': 'skills,', 'home.title3': 'not money',
    'home.sub': 'You know English but want to learn video editing? Find someone who will teach you in exchange for your knowledge.',
    'home.cta': 'Start for free',
    'home.s1t': 'Tell about yourself', 'home.s1': 'Say what you can do and what you want to learn.',
    'home.s2t': 'Find a partner', 'home.s2': 'Search people by skills and send a swap request.',
    'home.s3t': 'Learn together', 'home.s3': 'You teach them, they teach you. No money.',
    'auth.registerTitle': 'Create account', 'auth.loginTitle': 'Welcome back',
    'auth.name': 'Name', 'auth.email': 'Email', 'auth.password': 'Password', 'auth.forgot': 'Forgot password?',
    'auth.wait': 'Please wait...', 'auth.registerBtn': 'Sign up', 'auth.loginBtn': 'Log in',
    'auth.haveAccount': 'Already have an account?', 'auth.noAccount': "Don't have an account?",
    'verify.title': 'Confirm your email', 'verify.sent': 'We sent a 6-digit code to', 'verify.spam': 'Check your Spam folder too.',
    'verify.noEmail': 'No email given. Go back to the sign up page.', 'verify.checking': 'Checking...',
    'verify.confirm': 'Confirm', 'verify.resend': 'Resend code', 'verify.resent': 'New code sent',
    'forgot.title': 'Forgot password?', 'forgot.sub': "Enter your email. We'll send a code to your linked Telegram or email.",
    'forgot.sending': 'Sending...', 'forgot.getCode': 'Get code', 'forgot.back': 'Back to log in',
    'forgot.newTitle': 'New password', 'forgot.code': 'Code from the message', 'forgot.newPass': 'New password',
    'forgot.repeat': 'Repeat password', 'forgot.rules': 'At least 8 characters, a letter and a digit.',
    'forgot.saving': 'Saving...', 'forgot.change': 'Change password', 'forgot.again': 'Send code again',
    'common.mismatch': "Passwords don't match", 'common.loading': 'Loading...', 'common.find': 'Search',
    'common.back': 'Back', 'common.next': 'Next', 'common.save': 'Save', 'common.saved': 'Saved',
    'cab.hello': 'Hi, {name}!', 'cab.skills': 'My skills', 'cab.people': 'Find people', 'cab.swaps': 'Requests & chat', 'cab.profile': 'Profile',
    'lvl.beginner': 'beginner', 'lvl.intermediate': 'intermediate', 'lvl.advanced': 'advanced',
    'skills.empty': 'Empty for now. Add your first skill.', 'skills.placeholder': 'For example: English, Video editing',
    'skills.offer': 'I can teach', 'skills.want': 'I want to learn', 'skills.add': 'Add', 'skills.delete': 'Delete',
    'people.search': 'Search by name or skill, e.g. "English"', 'people.none': 'Nobody found. Try another search.',
    'people.noBio': "Hasn't written about themselves yet", 'people.propose': 'Propose a swap',
    'req.teach': 'I will teach', 'req.learn': 'I want to learn', 'req.message': 'Message', 'req.placeholder': "Hi! Let's swap skills",
    'req.send': 'Send request', 'req.sent': 'Request sent!',
    'swaps.empty': 'No requests yet. Find someone in "Find people" and propose a swap.',
    'swaps.incoming': 'Incoming from', 'swaps.outgoing': 'Your request to', 'swaps.youTeach': 'You teach:', 'swaps.youLearn': 'You learn:',
    'swaps.accept': 'Accept', 'swaps.reject': 'Reject', 'swaps.hideChat': 'Hide chat', 'swaps.openChat': 'Open chat',
    'st.pending': 'pending', 'st.accepted': 'accepted', 'st.rejected': 'rejected',
    'chat.empty': 'Write the first message and agree on a lesson time', 'chat.placeholder': 'Message...', 'chat.send': 'Send',
    'profile.about': 'About me', 'pass.title': 'Change password', 'pass.current': 'Current password', 'pass.new': 'New password',
    'pass.repeat': 'Repeat new password', 'pass.done': 'Password changed. You need to log in again on other devices',
    'tg.title': 'Telegram notifications', 'tg.linked': 'Telegram linked ✅', 'tg.unlink': 'Unlink',
    'tg.codeInfo': 'The code is valid for 10 minutes. Send it to the bot:', 'tg.open': 'Open @{bot} and link automatically',
    'tg.check': "I've sent the code, check", 'tg.about': "Get swap requests in Telegram and accept them with one tap. Password reset codes come here too.",
    'tg.getCode': 'Get code',
    'admin.title': 'Admin panel', 'admin.users': 'users', 'admin.blocked': 'blocked', 'admin.admins': 'admins',
    'admin.search': 'Search by name or email', 'admin.none': 'Nobody found', 'admin.name': 'Name', 'admin.role': 'Role',
    'admin.status': 'Status', 'admin.isBlocked': 'blocked', 'admin.isActive': 'active', 'admin.unblock': 'Unblock',
    'admin.block': 'Block', 'admin.unadmin': 'Remove admin', 'admin.makeAdmin': 'Make admin',
    'nf.text': "This page doesn't exist.", 'nf.home': 'Home',
  },
};

// Сообщения сервера приходят на русском: переводим их здесь [узбекский, английский]
const server = {
  'Email уже зарегистрирован': ["Bu email allaqachon ro'yxatdan o'tgan", 'This email is already registered'],
  'Аккаунт заблокирован': ['Akkaunt bloklangan', 'Account is blocked'],
  'Введите пароль': ['Parolni kiriting', 'Enter your password'],
  'Введите текущий пароль': ['Joriy parolni kiriting', 'Enter your current password'],
  'Восстановление пароля временно недоступно. Напишите администратору': ["Parolni tiklash vaqtincha ishlamayapti. Adminga yozing", 'Password reset is temporarily unavailable. Contact the admin'],
  'Вы уже отправили этому человеку заявку, дождитесь ответа': ['Bu odamga allaqachon taklif yuborgansiz, javobini kuting', 'You already sent this person a request, wait for the answer'],
  'Заявка не найдена': ['Taklif topilmadi', 'Request not found'],
  'Заявка уже обработана': ["Taklifga allaqachon javob berilgan", 'Request already answered'],
  'Имя минимум 2 символа': ['Ism kamida 2 belgi', 'Name must be at least 2 characters'],
  'Код недействителен или истёк': ["Kod noto'g'ri yoki muddati o'tgan", 'Code is invalid or expired'],
  'Код состоит из 6 цифр': ['Kod 6 ta raqamdan iborat', 'The code has 6 digits'],
  'Максимум 1000 символов': ['Maksimum 1000 belgi', 'Maximum 1000 characters'],
  'Максимум 20 навыков': ["Maksimum 20 ta ko'nikma", 'Maximum 20 skills'],
  'Максимум 40 символов': ['Maksimum 40 belgi', 'Maximum 40 characters'],
  'Навык максимум 40 символов': ["Ko'nikma maksimum 40 belgi", 'Skill maximum 40 characters'],
  'Навык минимум 2 символа': ["Ko'nikma kamida 2 belgi", 'Skill must be at least 2 characters'],
  'Название навыка минимум 2 символа': ["Ko'nikma nomi kamida 2 belgi", 'Skill name must be at least 2 characters'],
  'Не выбран человек': ['Odam tanlanmagan', 'No person selected'],
  'Не удалось отправить письмо. Проверьте email и попробуйте позже': ["Xat yuborib bo'lmadi. Emailni tekshirib, keyinroq urinib ko'ring", "Couldn't send the email. Check the address and try later"],
  'Неверный email или пароль': ["Email yoki parol noto'g'ri", 'Wrong email or password'],
  'Неверный код': ["Kod noto'g'ri", 'Wrong code'],
  'Недостаточно прав': ["Ruxsat yo'q", 'Not enough rights'],
  'Нельзя менять собственный аккаунт': ["O'z akkauntingizni o'zgartira olmaysiz", "You can't change your own account"],
  'Нельзя отправить заявку себе': ["O'zingizga taklif yubora olmaysiz", "You can't send a request to yourself"],
  'Нет доступа к этому чату': ["Bu chatga kirish huquqi yo'q", 'No access to this chat'],
  'Нечего обновлять': ["O'zgartiradigan narsa yo'q", 'Nothing to update'],
  'Ошибка валидации': ["Ma'lumotlar noto'g'ri", 'Validation error'],
  'Пароль должен содержать букву': ["Parolda harf bo'lishi kerak", 'Password must contain a letter'],
  'Пароль должен содержать цифру': ["Parolda raqam bo'lishi kerak", 'Password must contain a digit'],
  'Пароль максимум 72 символа': ['Parol maksimum 72 belgi', 'Password maximum 72 characters'],
  'Пароль минимум 8 символов': ['Parol kamida 8 belgi', 'Password must be at least 8 characters'],
  'Подождите минуту перед повторной отправкой кода': ['Kodni qayta yuborishdan oldin bir daqiqa kuting', 'Wait a minute before requesting a new code'],
  'Подтвердите email: мы отправили вам код': ['Emailni tasdiqlang: sizga kod yubordik', 'Confirm your email: we sent you a code'],
  'Пользователь не найден': ['Foydalanuvchi topilmadi', 'User not found'],
  'Пустое сообщение': ["Xabar bo'sh", 'Empty message'],
  'Слишком много попыток. Запросите новый код': ["Juda ko'p urinish. Yangi kod so'rang", 'Too many attempts. Request a new code'],
  'Слишком много попыток, попробуйте через 15 минут': ["Juda ko'p urinish, 15 daqiqadan keyin urinib ko'ring", 'Too many attempts, try again in 15 minutes'],
  'Слишком много запросов, попробуйте позже': ["Juda ko'p so'rov, keyinroq urinib ko'ring", 'Too many requests, try later'],
  'Такой навык уже добавлен': ["Bu ko'nikma allaqachon qo'shilgan", 'This skill is already added'],
  'Текущий пароль неверный': ["Joriy parol noto'g'ri", 'Current password is wrong'],
  'Требуется авторизация': ['Tizimga kirish kerak', 'Please log in'],
  'Чат откроется после принятия заявки': ['Chat taklif qabul qilingandan keyin ochiladi', 'Chat opens after the request is accepted'],
  'Это не ваша заявка': ['Bu sizning taklifingiz emas', 'This is not your request'],
  'Этот Telegram уже привязан к другому аккаунту': ["Bu Telegram boshqa akkauntga ulangan", 'This Telegram is linked to another account'],
  'Если такой аккаунт есть, мы отправили код в Telegram или на почту': ["Agar bunday akkaunt bo'lsa, kod Telegram'ga yoki pochtaga yuborildi", 'If this account exists, we sent a code to Telegram or email'],
  'Если аккаунт ожидает подтверждения, мы отправили новый код': ["Agar akkaunt tasdiqlanmagan bo'lsa, yangi kod yubordik", 'If the account is unconfirmed, we sent a new code'],
  'Некорректный email': ["Email noto'g'ri", 'Invalid email'],
  'Такой почты не существует. Проверьте адрес': ["Bunday pochta mavjud emas. Manzilni tekshiring", "This email domain doesn't exist. Check the address"],
  'Сервер недоступен, попробуйте через минуту': ["Server ishlamayapti, bir daqiqadan keyin urinib ko'ring", 'Server unavailable, try again in a minute'],
  'Ошибка запроса': ["So'rovda xato", 'Request error'],
  'Внутренняя ошибка сервера': ['Serverda xato', 'Internal server error'],
};

// Текущий язык нужен и вне React (в lib/api.js для перевода ошибок)
let current = 'ru';

export function translateServer(msg) {
  if (!msg || current === 'ru') return msg;
  const idx = current === 'uz' ? 0 : 1;
  if (server[msg]) return server[msg][idx];
  // "Опечатка в адресе почты. Может быть, @gmail.com?"
  const typo = msg.match(/^Опечатка в адресе почты\. Может быть, (@\S+)\?$/);
  if (typo) return current === 'uz' ? `Pochta manzilida xato. Balki ${typo[1]}?` : `Typo in the email. Did you mean ${typo[1]}?`;
  return msg;
}

const LangContext = createContext({ lang: 'ru', setLang: () => {}, t: (k) => k });
export const useT = () => useContext(LangContext);

export function LangProvider({ children }) {
  const [lang, setLangState] = useState('ru');

  // Язык из прошлого визита, иначе язык браузера
  useEffect(() => {
    let saved = null;
    try { saved = localStorage.getItem('lang'); } catch {}
    const browser = (navigator.language || 'ru').slice(0, 2);
    const next = [saved, browser].find((l) => dict[l]) || 'ru';
    current = next;
    setLangState(next);
  }, []);

  useEffect(() => { document.documentElement.lang = lang; }, [lang]);

  const setLang = (l) => {
    if (!dict[l]) return;
    current = l;
    setLangState(l);
    try { localStorage.setItem('lang', l); } catch {}
  };

  const t = useCallback(
    (key, vars) => {
      let s = dict[lang][key] ?? dict.ru[key] ?? key;
      if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, v);
      return s;
    },
    [lang]
  );

  return <LangContext.Provider value={{ lang, setLang, t }}>{children}</LangContext.Provider>;
}
