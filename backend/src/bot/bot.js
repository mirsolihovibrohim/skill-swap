import { Telegraf, Markup } from 'telegraf';
import env from '../config/env.js';
import events from '../utils/events.js';
import User from '../models/User.js';
import * as swapService from '../services/swap.service.js';
import * as userService from '../services/user.service.js';
import * as telegramService from '../services/telegram.service.js';
import * as infoService from '../services/info.service.js';

// Всё, что пришло от пользователей, экранируем: иначе в сообщение можно подсунуть HTML-разметку
const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const ICON = { pending: '⏳', accepted: '✅', rejected: '❌' };
const HTML = { parse_mode: 'HTML' };

const swapButtons = (id) =>
  Markup.inlineKeyboard([[Markup.button.callback('✅ Принять', `accept:${id}`), Markup.button.callback('❌ Отклонить', `reject:${id}`)]]);

export async function startBot() {
  if (!env.telegramToken) {
    console.log('TELEGRAM_BOT_TOKEN не задан, Telegram-бот не запущен');
    return;
  }
  const bot = new Telegraf(env.telegramToken);

  const currentUser = (ctx) => User.findOne({ telegramId: String(ctx.from.id) });
  async function requireUser(ctx) {
    const user = await currentUser(ctx);
    if (!user || user.isBlocked) {
      await ctx.reply('Сначала привяжи аккаунт: на сайте открой Профиль → Telegram, получи код и отправь мне /link КОД');
      return null;
    }
    return user;
  }

  async function link(ctx, code) {
    if (!code) return ctx.reply('Отправь код так: /link КОД');
    try {
      await telegramService.linkAccount(code, ctx.from.id);
      await ctx.reply('Готово! Аккаунт привязан ✅ Теперь я буду присылать заявки на обмен.\n\nКоманды: /myswaps, /search, /help');
    } catch (err) {
      await ctx.reply(err.status ? err.message : 'Не удалось привязать аккаунт');
    }
  }

  bot.start((ctx) => {
    const code = ctx.message.text.split(' ')[1]; // ссылка вида t.me/бот?start=КОД
    if (code) return link(ctx, code);
    return ctx.reply('Привет! Я бот SkillSwap 👋\nПривяжи аккаунт: на сайте Профиль → Telegram → «Получить код», затем /link КОД\n\n/help показывает все команды');
  });

  bot.command('link', (ctx) => link(ctx, ctx.message.text.split(' ')[1]));

   bot.help((ctx) =>
    ctx.reply(
      '/link КОД привязать аккаунт\n/myswaps мои заявки на обмен\n/search слово найти людей по навыку\n' +
        '/weather [город] погода (по умолчанию Ташкент)\n/usd курс доллара\n/unlink отвязать Telegram'
    )
  );
  bot.command('myswaps', async (ctx) => {
    const user = await requireUser(ctx);
    if (!user) return;
    const swaps = (await swapService.listSwaps(user.id)).slice(0, 10);
    if (swaps.length === 0) return ctx.reply('Заявок пока нет');

    const lines = swaps.map((s) => {
      const incoming = s.to.id === user.id;
      const other = incoming ? s.from.name : s.to.name;
      const teach = incoming ? s.wantedSkill : s.offeredSkill;
      const learn = incoming ? s.offeredSkill : s.wantedSkill;
      return `${ICON[s.status]} ${incoming ? 'от' : 'для'} <b>${esc(other)}</b>: ты учишь «${esc(teach)}», тебя учат «${esc(learn)}»`;
    });
    await ctx.reply(lines.join('\n\n'), HTML);

    // Входящие без ответа показываем отдельно, с кнопками
    for (const s of swaps.filter((x) => x.to.id === user.id && x.status === 'pending')) {
      await ctx.reply(`Заявка от <b>${esc(s.from.name)}</b>`, { ...HTML, ...swapButtons(s.id) });
    }
  });

  bot.command('search', async (ctx) => {
    const user = await requireUser(ctx);
    if (!user) return;
    const q = ctx.message.text.split(' ').slice(1).join(' ').trim();
    if (!q) return ctx.reply('Напиши, что искать: /search английский');
    const { users } = await userService.searchUsers(user.id, { q, page: 1 });
    if (users.length === 0) return ctx.reply('Никого не нашли');
    const text = users
      .slice(0, 5)
      .map((u) => `👤 <b>${esc(u.name)}</b>\n${u.skills.map((s) => esc(s.name)).join(', ') || 'навыков нет'}`)
      .join('\n\n');
    await ctx.reply(`${text}\n\nОтправить заявку можно на сайте.`, HTML);
  });

  bot.command('unlink', async (ctx) => {
    const user = await currentUser(ctx);
    if (!user) return ctx.reply('Аккаунт и так не привязан');
    await telegramService.unlink(user.id);
    await ctx.reply('Telegram отвязан. Уведомлений больше не будет.');
  });

    bot.command('weather', async (ctx) => {
    const city = ctx.message.text.split(' ').slice(1).join(' ').trim() || 'Ташкент';
    try {
      const w = await infoService.getWeather(city);
      const days = w.days
        .map((d) => `${d.date.slice(5)}: ${d.min}…${d.max}°C, ${d.desc}, дождь ${d.rain ?? 0}%`)
        .join('\n');
      await ctx.reply(
        `📍 <b>${esc(w.place)}</b>${w.country ? ', ' + esc(w.country) : ''}\n` +
          `${w.desc}, <b>${w.temp}°C</b> (ощущается как ${w.feels}°C)\n` +
          `💧 влажность ${w.humidity}%, 💨 ветер ${w.wind} км/ч\n\n` +
          `Прогноз на 3 дня:\n${days}`,
        HTML
      );
    } catch (err) {
      await ctx.reply(err.status ? err.message : 'Не удалось получить погоду');
    }
  });

  bot.command('usd', async (ctx) => {
    try {
      const r = await infoService.getUsdRate();
      const fmt = (n) => n.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      const trend = r.diff > 0 ? `📈 +${fmt(r.diff)}` : r.diff < 0 ? `📉 ${fmt(r.diff)}` : '➖ без изменений';
      await ctx.reply(
        `💵 <b>1 USD = ${fmt(r.rate)} сум</b>\n${trend} к прошлому курсу\n` +
          `Курс ЦБ Узбекистана на ${esc(r.date)}\n\n` +
          'Это официальный курс. В обменных пунктах и банках он может отличаться.',
        HTML
      );
    } catch (err) {
      await ctx.reply(err.status ? err.message : 'Не удалось получить курс');
    }
  });
  // Нажатие кнопок «Принять» и «Отклонить»
  bot.action(/^(accept|reject):(.+)$/, async (ctx) => {
    const user = await currentUser(ctx);
    if (!user) return ctx.answerCbQuery('Аккаунт не привязан', { show_alert: true });
    const status = ctx.match[1] === 'accept' ? 'accepted' : 'rejected';
    try {
      // respond проверяет, что заявка адресована именно этому пользователю
      await swapService.respond(user.id, ctx.match[2], status);
      await ctx.editMessageReplyMarkup({ inline_keyboard: [] });
      await ctx.answerCbQuery(status === 'accepted' ? 'Заявка принята ✅' : 'Заявка отклонена');
      if (status === 'accepted') await ctx.reply('Заявка принята ✅ Напишите друг другу в чате на сайте и договоритесь о занятии.');
    } catch (err) {
      await ctx.answerCbQuery(err.status ? err.message : 'Ошибка', { show_alert: true });
    }
  });

  // Уведомления: сервис заявок присылает события, бот отправляет сообщения
  const send = async (userId, text, extra) => {
    try {
      const u = await User.findById(userId);
      if (u?.telegramId) await bot.telegram.sendMessage(u.telegramId, text, { ...HTML, ...extra });
    } catch (err) {
      console.error('Telegram: не удалось отправить уведомление:', err.message);
    }
  };

  events.on('swap:created', (s) =>
    send(
      s.to.id,
      `📩 Новая заявка на обмен от <b>${esc(s.from.name)}</b>\n\nОн(а) научит тебя: <b>${esc(s.offeredSkill)}</b>\nХочет научиться у тебя: <b>${esc(s.wantedSkill)}</b>` +
        (s.message ? `\n\n«${esc(s.message)}»` : ''),
      swapButtons(s.id)
    )
  );

  events.on('swap:answered', (s) =>
    send(
      s.from.id,
      s.status === 'accepted'
        ? `✅ <b>${esc(s.to.name)}</b> принял(а) твою заявку! Напиши в чате на сайте.`
        : `❌ <b>${esc(s.to.name)}</b> отклонил(а) твою заявку.`
    )
  );

  bot.catch((err) => console.error('Ошибка бота:', err.message));

  bot.telegram
    .setMyCommands([
      { command: 'weather', description: 'Погода (например: /weather Самарканд)' },
      { command: 'usd', description: 'Курс доллара' },
      { command: 'myswaps', description: 'Мои заявки на обмен' },
      { command: 'search', description: 'Найти людей по навыку' },
      { command: 'help', description: 'Все команды' },
    ])
    .catch(() => {});
    
  bot.launch({ dropPendingUpdates: true }).catch((err) => console.error('Бот не запустился:', err.message));
  console.log('Telegram-бот запущен');

  process.once('SIGINT', () => bot.stop('SIGINT'));
  process.once('SIGTERM', () => bot.stop('SIGTERM'));
}