'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import ProfileTab from '@/components/cabinet/ProfileTab';
import SkillsTab from '@/components/cabinet/SkillsTab';
import PeopleTab from '@/components/cabinet/PeopleTab';
import SwapsTab from '@/components/cabinet/SwapsTab';

const TABS = [['skills', 'Мои навыки'], ['people', 'Найти людей'], ['swaps', 'Заявки и чат'], ['profile', 'Профиль']];

export default function Cabinet() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState('skills');

  useEffect(() => { if (!loading && !user) router.replace('/login'); }, [user, loading, router]);
  if (loading || !user) return <p className="muted center">Загрузка...</p>;

  return (
    <>
      <h1>Привет, {user.name}!</h1>
      <div className="tabs">
        {TABS.map(([id, label]) => (
          <button key={id} className={tab === id ? 'tab active' : 'tab'} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>
      {tab === 'skills' && <SkillsTab />}
      {tab === 'people' && <PeopleTab />}
      {tab === 'swaps' && <SwapsTab />}
      {tab === 'profile' && <ProfileTab />}
    </>
  );
}