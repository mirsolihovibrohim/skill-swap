import Link from 'next/link';

export const metadata = { title: 'Страница не найдена' };

export default function NotFound() {
  return (
    <section className="hero">
      <h1>404</h1>
      <p>Такой страницы нет.</p>
      <Link href="/" className="btn">На главную</Link>
    </section>
  );
}
