import Link from 'next/link';

const steps = [
  ['1', 'Расскажи о себе', 'Укажи, что умеешь и чему хочешь научиться.'],
  ['2', 'Найди партнёра', 'Ищи людей по навыкам и отправляй заявку на обмен.'],
  ['3', 'Учитесь вместе', 'Ты учишь его, он учит тебя. Без денег.'],
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <h1>Обменивайся <span>навыками</span>,<br />а не деньгами</h1>
        <p>Ты знаешь английский, а хочешь освоить монтаж? Найди того, кто научит тебя в обмен на твои знания.</p>
        <Link href="/register" className="btn big">Начать бесплатно</Link>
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
