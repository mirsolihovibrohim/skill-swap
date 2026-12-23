# Skill Swap: deploy (bepul)

## 1. MongoDB Atlas
1. mongodb.com/atlas → bepul **M0** cluster yarating.
2. Database Access → user + parol.
3. Network Access → `0.0.0.0/0` (Render IP doimiy emas).
4. Connect → Drivers → linkni oling, `/` dan keyin `skillswap` yozing.

## 2. Brevo (email kodlar uchun)
Render bepul tarifda SMTP (Gmail) **ishlamaydi**, shuning uchun Brevo API.
1. brevo.com → ro'yxatdan o'ting.
2. Senders → o'z gmailingizni qo'shib tasdiqlang (bu `MAIL_FROM`).
3. SMTP & API → API Keys → yangi kalit (bu `BREVO_API_KEY`).

## 3. Backend → Render
1. Kodni GitHubga push qiling.
2. render.com → New → **Blueprint** → repo tanlang (`render.yaml` o'zi topiladi).
3. So'ralgan qiymatlarni yozing:
   - `MONGODB_URI` — Atlas linki
   - `CLIENT_URL` — Vercel manzili (4-qadamdan keyin yozasiz)
   - `BREVO_API_KEY`, `MAIL_FROM`
   - `TELEGRAM_BOT_TOKEN`, `TELEGRAM_BOT_USERNAME` (ixtiyoriy)
4. Tekshirish: `https://SIZNING-API.onrender.com/api/health/db` → `ok`

## 4. Frontend → Vercel
1. vercel.com → Add New → Project → repo.
2. **Root Directory: `frontend`**
3. Environment Variables:
   - `NEXT_PUBLIC_API_URL` = `/api`
   - `BACKEND_URL` = `https://SIZNING-API.onrender.com`
   - `NEXT_PUBLIC_SITE_URL` = `https://SIZNING-SAYT.vercel.app`
4. Deploy. Keyin Render'da `CLIENT_URL` ni Vercel manziliga o'zgartiring.

## 5. Admin qilish
Ro'yxatdan o'ting, keyin kompyuterda (`backend/.env` da Atlas linki bilan):
```
cd backend
npm run make-admin -- sizning@email.com
```

## Eslatma
- Render bepul server 15 daqiqa ishlatilmasa "uxlaydi" (birinchi ochilish ~50 sekund), bot ham to'xtaydi.
  Yechim: cron-job.org da har 10 daqiqada `.../api/health` ga so'rov qo'ying.
- Botni bir vaqtda ham kompyuterda, ham Render'da ishga tushirmang (bitta token = bitta joy).

## 6. Email (Google Apps Script — Brevo o'rniga)
1. **script.google.com** → **Новый проект**
2. `tools/google-apps-script-mail.js` dagi kodni to'liq ko'chirib qo'ying
3. `SECRET` qatoriga uzun parol o'ylab yozing (faqat harf va raqam)
4. **Развернуть** → **Новое развертывание** → ⚙️ → **Веб-приложение**
   - Запуск от имени: **Я**
   - Кто имеет доступ: **Все**
5. **Развернуть** → Gmail'ga ruxsat bering (Advanced → Go to project → Allow)
6. `/exec` bilan tugaydigan URL'ni nusxalang
7. Render → Environment:
   - `GAS_MAIL_URL` = shu URL
   - `GAS_MAIL_SECRET` = SECRET'dagi parol
   - `EMAIL_VERIFICATION` qatorini **o'chiring** (endi ro'yxatdan o'tishda email kod so'raladi)

## 7. Telegram bot
Render → Environment: `TELEGRAM_BOT_TOKEN`, `TELEGRAM_BOT_USERNAME`.
Render'da bot **webhook** orqali ishlaydi (server uxlasa ham Telegram uni uyg'otadi).
Logs'da `Telegram-бот запущен (webhook)` chiqishi kerak.
⚠️ Kompyuterda `npm run dev` qilsangiz, bot Render'dan uziladi. Keyin Render'da **Manual Deploy** qiling.
