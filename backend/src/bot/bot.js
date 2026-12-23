import { Telegraf, Markup } from 'telegraf';
import env from '../config/env.js';
import events from '../utils/events.js';
import { setTelegramSender } from '../utils/notifier.js';
import User from '../models/User.js';
import Swap from '../models/Swap.js';
import * as swapService from '../services/swap.service.js';
import * as userService from '../services/user.service.js';
import * as telegramService from '../services/telegram.service.js';
import * as infoService from '../services/info.service.js';
import { t, pickLang } from './texts.js';
import crypto from 'node:crypto';
import { botRouter } from '../app.js';

// Всё, что пришло от пользователей, экранируем: иначе в сообщение можно подсунуть HTML-разметку
const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const ICON = { pending: '⏳', accepted: '✅', rejected: '❌' };
const HTML = { parse_mode: 'HTML' };

// Город по умолчанию для погоды на каждом языке
const DEFAULT_CITY = { uz: 'Tashkent', ru: 'Tashkent', en: 'Tashkent' };

const swapButtons = (id, L) =>
  Markup.inlineKeyboard([[Markup.button.callback(L.accept, `accept:${id}`), Markup.button.callback(L.reject, `reject:${id}`)]]);

// Кнопки под полем ввода
const mainMenu = (L) =>
  Markup.keyboard([
    [L.btnUsd, L.btnWeather],
    [L.btnAbout, L.btnSite],
    [L.btnSwaps, L.btnHelp],
  ]).resize();

// Тексты кнопок на всех языках, чтобы кнопка работала, даже если язык Telegram сменили
const allBtn = (key) => ['uz', 'ru', 'en'].map((l) => t(l)[key]);

const fmtMoney = (n) => n.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export async function startBot() {
  if (!env.telegramToken) {
    console.log('TELEGRAM_BOT_TOKEN не задан, Telegram-бот не запущен');
    return;
  }
  const bot = new Telegraf(env.telegramToken);

  // Язык каждого сообщения: из настроек Telegram пользователя
  bot.use((ctx, next) => {
    ctx.lang = pickLang(ctx.from?.language_code);
    ctx.L = t(ctx.lang);
    return next();
  });

  const currentUser = (ctx) => User.findOne({ telegramId: String(ctx.from.id) });
  async function requireUser(ctx) {
    const user = await currentUser(ctx);
    if (!user || user.isBlocked) {
      await ctx.reply(ctx.L.needLink, mainMenu(ctx.L));
      return null;
    }
    return user;
  }

  async function link(ctx, code) {
    if (!code) return ctx.reply(ctx.L.linkHow);
    try {
      await telegramService.linkAccount(code, ctx.from.id, ctx.lang);
      await ctx.reply(ctx.L.linked, mainMenu(ctx.L));
    } catch (err) {
      await ctx.reply(err.status ? err.message : ctx.L.linkFail);
    }
  }

  // ---------- Курс доллара ----------
  async function sendUsd(ctx) {
    try {
      const r = await infoService.getUsdRate();
      const L = ctx.L;
      const trend = r.diff > 0 ? L.up(fmtMoney(r.diff)) : r.diff < 0 ? L.down(fmtMoney(r.diff)) : L.same;
      await ctx.reply(L.usd(fmtMoney(r.rate), trend, esc(r.date)), HTML);
    } catch {
      await ctx.reply(ctx.L.usdFail);
    }
  }

  // ---------- Погода ----------
  async function sendWeather(ctx, city) {
    const L = ctx.L;
    const name = city || DEFAULT_CITY[ctx.lang];
    try {
      const w = await infoService.getWeather(name, ctx.lang);
      const days = w.days.map(L.day).join('\n');
      const safe = { ...w, place: esc(w.place), country: esc(w.country) };
      await ctx.reply(L.weather(safe, days) + (city ? '' : L.weatherHint), HTML);
    } catch (err) {
      await ctx.reply(err.status === 404 ? L.cityNotFound : L.weatherFail);
    }
  }

  // ---------- О сайте ----------
  async function sendAbout(ctx) {
    const [users, skillsAgg, swaps] = await Promise.all([
      User.countDocuments({ isBlocked: false }),
      User.aggregate([{ $project: { n: { $size: '$skills' } } }, { $group: { _id: null, total: { $sum: '$n' } } }]),
      Swap.countDocuments({ status: 'accepted' }),
    ]);
    const stats = { users, skills: skillsAgg[0]?.total || 0, swaps };
    await ctx.reply(ctx.L.about(stats), { ...HTML, ...siteButton(ctx.L) });
  }

  // Telegram принимает только https-ссылки (localhost не подойдёт)
  const siteButton = (L) =>
    env.clientUrl.startsWith('https://') ? Markup.inlineKeyboard([[Markup.button.url(L.siteBtn, env.clientUrl)]]) : {};
  const sendSite = (ctx) => ctx.reply(`${ctx.L.siteOpen}\n${env.clientUrl}`, siteButton(ctx.L));

  // ---------- Мои заявки ----------
  async function sendSwaps(ctx) {
    const user = await requireUser(ctx);
    if (!user) return;
    const L = ctx.L;
    const swaps = (await swapService.listSwaps(user.id)).slice(0, 10);
    if (swaps.length === 0) return ctx.reply(L.noSwaps);

    const lines = swaps.map((s) => {
      const incoming = s.to.id === user.id;
      const other = incoming ? s.from.name : s.to.name;
      const teach = incoming ? s.wantedSkill : s.offeredSkill;
      const learn = incoming ? s.offeredSkill : s.wantedSkill;
      return L.swapLine(ICON[s.status], incoming, esc(other), esc(teach), esc(learn));
    });
    await ctx.reply(lines.join('\n\n'), HTML);

    // Входящие без ответа показываем отдельно, с кнопками
    for (const s of swaps.filter((x) => x.to.id === user.id && x.status === 'pending')) {
      await ctx.reply(L.swapFrom(esc(s.from.name)), { ...HTML, ...swapButtons(s.id, L) });
    }
  }

  // ---------- Команды ----------
  bot.start((ctx) => {
    const code = ctx.message.text.split(' ')[1]; // ссылка вида t.me/бот?start=КОД
    if (code) return link(ctx, code);
    return ctx.reply(ctx.L.start, mainMenu(ctx.L));
  });

  bot.help((ctx) => ctx.reply(ctx.L.help, mainMenu(ctx.L)));
  bot.command('link', (ctx) => link(ctx, ctx.message.text.split(' ')[1]));
  bot.command('usd', sendUsd);
  bot.command('weather', (ctx) => sendWeather(ctx, ctx.message.text.split(' ').slice(1).join(' ').trim()));
  bot.command('about', sendAbout);
  bot.command('site', sendSite);
  bot.command('myswaps', sendSwaps);

  bot.command('search', async (ctx) => {
    const user = await requireUser(ctx);
    if (!user) return;
    const L = ctx.L;
    const q = ctx.message.text.split(' ').slice(1).join(' ').trim();
    if (!q) return ctx.reply(L.searchHow);
    const { users } = await userService.searchUsers(user.id, { q, page: 1 });
    if (users.length === 0) return ctx.reply(L.nobody);
    const text = users
      .slice(0, 5)
      .map((u) => `👤 <b>${esc(u.name)}</b>\n${u.skills.map((s) => esc(s.name)).join(', ') || L.noSkills}`)
      .join('\n\n');
    await ctx.reply(`${text}\n\n${L.sendOnSite}`, { ...HTML, ...siteButton(L) });
  });

  bot.command('unlink', async (ctx) => {
    const user = await currentUser(ctx);
    if (!user) return ctx.reply(ctx.L.notLinked);
    await telegramService.unlink(user.id);
    await ctx.reply(ctx.L.unlinked);
  });

  // Кнопки меню (на любом из трёх языков)
  bot.hears(allBtn('btnUsd'), sendUsd);
  bot.hears(allBtn('btnWeather'), (ctx) => sendWeather(ctx));
  bot.hears(allBtn('btnAbout'), sendAbout);
  bot.hears(allBtn('btnSite'), sendSite);
  bot.hears(allBtn('btnSwaps'), sendSwaps);
  bot.hears(allBtn('btnHelp'), (ctx) => ctx.reply(ctx.L.help, mainMenu(ctx.L)));

  // Нажатие кнопок «Принять» и «Отклонить»
  bot.action(/^(accept|reject):(.+)$/, async (ctx) => {
    const L = ctx.L;
    const user = await currentUser(ctx);
    if (!user) return ctx.answerCbQuery(L.notLinked, { show_alert: true });
    const status = ctx.match[1] === 'accept' ? 'accepted' : 'rejected';
    try {
      // respond проверяет, что заявка адресована именно этому пользователю
      await swapService.respond(user.id, ctx.match[2], status);
      await ctx.editMessageReplyMarkup({ inline_keyboard: [] });
      await ctx.answerCbQuery(status === 'accepted' ? L.accepted : L.rejected);
      if (status === 'accepted') await ctx.reply(L.acceptedChat, siteButton(L));
    } catch (err) {
      await ctx.answerCbQuery(err.status ? err.message : L.error, { show_alert: true });
    }
  });

  // ---------- Уведомления с сайта ----------
  const notify = async (userId, build, extra) => {
    try {
      const u = await User.findById(userId);
      if (!u?.telegramId) return;
      const L = t(u.telegramLang);
      await bot.telegram.sendMessage(u.telegramId, build(L), { ...HTML, ...(extra ? extra(L) : {}) });
    } catch (err) {
      console.error('Telegram: не удалось отправить уведомление:', err.message);
    }
  };

  events.on('swap:created', (s) =>
    notify(
      s.to.id,
      (L) => L.newSwap(esc(s.from.name), esc(s.offeredSkill), esc(s.wantedSkill), s.message ? esc(s.message) : ''),
      (L) => swapButtons(s.id, L)
    )
  );

  events.on('swap:answered', (s) =>
    notify(s.from.id, (L) => (s.status === 'accepted' ? L.swapAccepted(esc(s.to.name)) : L.swapRejected(esc(s.to.name))))
  );

  // Через бота сервисы шлют коды (например, сброс пароля)
  setTelegramSender((chatId, text) => bot.telegram.sendMessage(chatId, text, HTML));

  bot.catch((err) => console.error('Ошибка бота:', err.message));

  // Меню команд в Telegram на трёх языках
  const commands = (L, lang) => [
    { command: 'usd', description: L.btnUsd.replace(/^\S+\s*/, '') },
    { command: 'weather', description: L.btnWeather.replace(/^\S+\s*/, '') },
    { command: 'about', description: L.btnAbout.replace(/^\S+\s*/, '') },
    { command: 'site', description: L.btnSite.replace(/^\S+\s*/, '') },
    { command: 'myswaps', description: L.btnSwaps.replace(/^\S+\s*/, '') },
    { command: 'help', description: L.btnHelp.replace(/^\S+\s*/, '') },
  ];
  bot.telegram.setMyCommands(commands(t('uz'))).catch(() => {});
  for (const lang of ['uz', 'ru', 'en']) {
    bot.telegram.setMyCommands(commands(t(lang), lang), { language_code: lang }).catch(() => {});
  }

  if (env.publicUrl) {
    // Webhook: Telegram сам присылает сообщения на сервер и будит его, если бесплатный Render уснул
    try {
      bot.botInfo = await bot.telegram.getMe(); // заранее, чтобы первый webhook не ждал
      const secret = crypto.createHash('sha256').update(env.telegramToken).digest('hex').slice(0, 32);
      const webhook = await bot.createWebhook({
        domain: env.publicUrl,
        path: `/telegram-webhook/${secret.slice(0, 12)}`,
        secret_token: secret,
        drop_pending_updates: true,
      });
      botRouter.use(webhook);
      console.log('Telegram-бот запущен (webhook):', env.publicUrl);
    } catch (err) {
      console.error('Бот не запустился (webhook):', err.message);
    }
  } else {
    // Локально: polling
    bot.launch({ dropPendingUpdates: true }).catch((err) => console.error('Бот не запустился:', err.message));
    console.log('Telegram-бот запущен (polling)');
    const stop = (reason) => { try { bot.stop(reason); } catch {} };
    process.once('SIGINT', () => stop('SIGINT'));
    process.once('SIGTERM', () => stop('SIGTERM'));
  }
}
