import 'dotenv/config';

const required = ['MONGODB_URI', 'JWT_ACCESS_SECRET'];
for (const key of required) {
  if (!process.env[key]) {
    console.error(`Не задана переменная окружения ${key}. Проверь файл .env`);
    process.exit(1);
  }
}

const env = {
  port: process.env.PORT || 3000,
  isProd: process.env.NODE_ENV === 'production',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:3001',
  mongoUri: process.env.MONGODB_URI,
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET,
  telegramToken: process.env.TELEGRAM_BOT_TOKEN || '',
  telegramBotUsername: process.env.TELEGRAM_BOT_USERNAME || '',
  smtpHost: process.env.SMTP_HOST || 'smtp.gmail.com',
  smtpPort: Number(process.env.SMTP_PORT) || 465,
  smtpUser: process.env.SMTP_USER || '',
  smtpPass: process.env.SMTP_PASS || '',
  mailFrom: process.env.MAIL_FROM || '',
  // EMAIL_VERIFICATION=off: вход сразу после регистрации, без кода на почту
  emailVerification: process.env.EMAIL_VERIFICATION !== 'off',
  brevoApiKey: process.env.BREVO_API_KEY || '',
  // Почта через Google Apps Script (бесплатно, со своего Gmail)
  gasMailUrl: process.env.GAS_MAIL_URL || '',
  gasMailSecret: process.env.GAS_MAIL_SECRET || '',
  // Публичный адрес сервера. Render задаёт RENDER_EXTERNAL_URL сам: тогда бот работает через webhook
  publicUrl: process.env.RENDER_EXTERNAL_URL || process.env.PUBLIC_URL || '',
  // Сколько прокси стоит перед сервером: Render = 1, Vercel (rewrites) + Render = 2
  trustProxy: Number(process.env.TRUST_PROXY) || 1,
};

export default env;