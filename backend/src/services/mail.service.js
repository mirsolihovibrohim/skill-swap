import nodemailer from 'nodemailer';
import env from '../config/env.js';
import ApiError from '../utils/ApiError.js';

// Render (бесплатный тариф) блокирует SMTP-порты 25/465/587.
// Поэтому на сервере письма шлём через HTTP API Brevo (BREVO_API_KEY),
// а локально можно по-старому через SMTP (Gmail).
const useGas = !!(env.gasMailUrl && env.gasMailSecret);
const useBrevo = !useGas && !!env.brevoApiKey;

const transporter =
  !useGas && !useBrevo && env.smtpUser
    ? nodemailer.createTransport({
        host: env.smtpHost,
        port: env.smtpPort,
        secure: env.smtpPort === 465,
        auth: { user: env.smtpUser, pass: env.smtpPass.replace(/\s/g, '') },
        connectionTimeout: 10000,
        greetingTimeout: 10000,
        socketTimeout: 15000,
      })
    : null;

if (useGas) console.log('Почта: отправка через Google Apps Script');
else if (useBrevo) console.log('Почта: отправка через Brevo API');
else if (transporter) {
  transporter
    .verify()
    .then(() => console.log('Почта: подключение к SMTP работает'))
    .catch((err) => console.error('Почта: ОШИБКА подключения к SMTP:', err.code, '|', err.message));
}

// Google Apps Script: наш скрипт в аккаунте Google отправляет письмо с вашего Gmail
async function sendViaGas({ to, subject, text, html }) {
  const res = await fetch(env.gasMailUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ secret: env.gasMailSecret, to, subject, text, html }),
    redirect: 'follow',
    signal: AbortSignal.timeout(20000),
  });
  const answer = (await res.text()).trim();
  if (!res.ok || answer !== 'ok') throw new Error(`Apps Script: ${res.status} ${answer.slice(0, 200)}`);
}

async function sendViaBrevo({ to, subject, text, html }) {
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': env.brevoApiKey, 'Content-Type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({
      sender: { email: env.mailFrom, name: 'SkillSwap' },
      to: [{ email: to }],
      subject,
      textContent: text,
      htmlContent: html,
    }),
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`Brevo HTTP ${res.status}: ${await res.text().catch(() => '')}`);
}

// Настроена ли отправка писем вообще
export const mailConfigured = () => useGas || useBrevo || !!transporter;

export function sendVerificationCode(to, code) {
  return send({
    to,
    subject: 'Код подтверждения SkillSwap',
    text: `Ваш код подтверждения: ${code}\nОн действует 10 минут. Если это были не вы, просто проигнорируйте письмо.`,
    html: `<p>Ваш код подтверждения SkillSwap:</p><h2 style="letter-spacing:6px">${code}</h2><p>Код действует 10 минут. Если это были не вы, просто проигнорируйте письмо.</p>`,
  }, code);
}

export function sendPasswordResetCode(to, code) {
  return send({
    to,
    subject: 'Восстановление пароля SkillSwap',
    text: `Код для сброса пароля: ${code}\nОн действует 10 минут. Если вы не запрашивали сброс, просто проигнорируйте письмо.`,
    html: `<p>Код для сброса пароля SkillSwap:</p><h2 style="letter-spacing:6px">${code}</h2><p>Код действует 10 минут. Если вы не запрашивали сброс, просто проигнорируйте письмо.</p>`,
  }, code);
}

async function send(letter, code) {
  const to = letter.to;

  if (!mailConfigured()) {
    if (env.isProd) throw new ApiError(500, 'Почта на сервере не настроена');
    console.log(`[DEV] Код подтверждения для ${to}: ${code}`);
    return;
  }
  try {
    if (useGas) await sendViaGas(letter);
    else if (useBrevo) await sendViaBrevo(letter);
    else await transporter.sendMail({ from: env.mailFrom || env.smtpUser, ...letter });
  } catch (err) {
    console.error('Не удалось отправить письмо:', err.code || '', '|', err.message);
    if (!env.isProd) {
      console.log(`[DEV] Код подтверждения для ${to}: ${code}`);
      return;
    }
    throw new ApiError(502, 'Не удалось отправить письмо. Проверьте email и попробуйте позже');
  }
}
