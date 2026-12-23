'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import ProfileTab from '@/components/cabinet/ProfileTab';
import SkillsTab from '@/components/cabinet/SkillsTab';
import PeopleTab from '@/components/cabinet/PeopleTab';
import SwapsTab from '@/components/cabinet/SwapsTab';
import { useT } from '@/lib/i18n';

const TABS = ['skills', 'people', 'swaps', 'profile'];

export default function Cabinet() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const { t } = useT();
  const [tab, setTab] = useState('skills');

  useEffect(() => { if (!loading && !user) router.replace('/login'); }, [user, loading, router]);
  if (loading || !user) return <p className="muted center">{t('common.loading')}</p>;

  return (
    <>
      <h1>{t('cab.hello', { name: user.name })}</h1>
      <div className="tabs">
        {TABS.map((id) => (
          <button key={id} className={tab === id ? 'tab active' : 'tab'} onClick={() => setTab(id)}>{t(`cab.${id}`)}</button>
        ))}
      </div>
      {tab === 'skills' && <SkillsTab />}
      {tab === 'people' && <PeopleTab />}
      {tab === 'swaps' && <SwapsTab />}
      {tab === 'profile' && <ProfileTab />}
    </>
  );
}