'use client';
import Link from 'next/link';
import { useT } from '@/lib/i18n';

export default function NotFound() {
  const { t } = useT();
  return (
    <section className="hero">
      <h1>404</h1>
      <p>{t('nf.text')}</p>
      <Link href="/" className="btn">{t('nf.home')}</Link>
    </section>
  );
}
