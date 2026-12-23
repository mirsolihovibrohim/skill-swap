import './globals.css';
import AuthProvider from '@/components/AuthProvider';
import { LangProvider } from '@/lib/i18n';
import Navbar from '@/components/Navbar';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3001';

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: 'SkillSwap: обменивайся навыками', template: '%s | SkillSwap' },
  description:
    'SkillSwap — платформа, где люди учат друг друга бесплатно: ты учишь тому, что умеешь, а тебя учат тому, что хочешь освоить. Английский, IT, дизайн и другие навыки.',
  keywords: ['обмен навыками', 'обучение бесплатно', 'изучение английского', 'программирование', 'SkillSwap'],
  alternates: { canonical: '/' },
  openGraph: {
    title: 'SkillSwap: обменивайся навыками',
    description: 'Учи других тому, что умеешь, и учись тому, что хочешь. Без денег.',
    url: siteUrl,
    siteName: 'SkillSwap',
    locale: 'ru_RU',
    type: 'website',
  },
  // Код подтверждения для Google Search Console (появится на шаге 5)
  verification: { google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION },
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <body>
        <LangProvider>
          <AuthProvider>
            <Navbar />
            <main className="container">{children}</main>
          </AuthProvider>
        </LangProvider>
      </body>
    </html>
  );
}