'use client';
import Link from 'next/link';
import { useT } from '@/lib/i18n';

export default function Home() {
  const { t } = useT();
  const steps = [1, 2, 3].map((n) => [String(n), t(`home.s${n}t`), t(`home.s${n}`)]);
  return (
    <>
      <section className="hero">
        <h1>{t('home.title1')} <span>{t('home.title2')}</span><br />{t('home.title3')}</h1>
        <p>{t('home.sub')}</p>
        <Link href="/register" className="btn big">{t('home.cta')}</Link>
      </section>
      <section className="grid">
        {steps.map(([n, title, text]) => (
          <div className="card" key={n}>
            <div className="num">{n}</div>
            <h3>{title}</h3>
            <p className="muted">{text}</p>
          </div>
        ))}
      </section>
    </>
  );
}
