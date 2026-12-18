import nodemailer from 'nodemailer';
import env from '../config/env.js';
import ApiError from '../utils/ApiError.js';

const transporter = env.smtpUser
  ? nodemailer.createTransport({
      host: env.smtpHost,
      port: env.smtpPort,
      secure: env.smtpPort === 465, // 465: сразу защищённое соединение, 587: STARTTLS
      // Google показывает пароль приложения с пробелами, лишние пробелы убираем сами
      auth: { user: env.smtpUser, pass: env.smtpPass.replace(/\s/g, '') },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
    })
  : null;

// При старте сервера проверяем, что почта вообще доступна
if (transporter) {
  transporter
    .verify()
    .then(() => console.log('Почта: подключение к SMTP работает'))
    .catch((err) => console.error('Почта: ОШИБКА подключения к SMTP:', err.code, '|', err.message));
}

export async function sendVerificationCode(to, code) {
  if (!transporter) {
    if (env.isProd) throw new ApiError(500, 'Почта на сервере не настроена');
    console.log(`[DEV] Код подтверждения для ${to}: ${code}`);
    return;
  }
  try {
    await transporter.sendMail({
      from: env.mailFrom || env.smtpUser,
      to,
      subject: 'Код подтверждения SkillSwap',
      text: `Ваш код подтверждения: ${code}\nОн действует 10 минут. Если это были не вы, просто проигнорируйте письмо.`,
      html: `<p>Ваш код подтверждения SkillSwap:</p><h2 style="letter-spacing:6px">${code}</h2><p>Код действует 10 минут. Если это были не вы, просто проигнорируйте письмо.</p>`,
    });
  } catch (err) {
    console.error('Не удалось отправить письмо:', err.code, '|', err.responseCode, '|', err.message);
    // При разработке не блокируем регистрацию: код виден в терминале
    if (!env.isProd) {
      console.log(`[DEV] Код подтверждения для ${to}: ${code}`);
      return;
    }
    throw new ApiError(502, 'Не удалось отправить письмо. Проверьте email и попробуйте позже');
  }
}