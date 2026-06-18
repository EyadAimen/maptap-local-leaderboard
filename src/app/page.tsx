'use client';

import { useEffect, useState } from 'react';
import AuthModal from './components/AuthModal';
import LeaderboardApp from './components/LeaderboardApp';
import { getUsername, saveUsername } from '@/lib/storage';

export default function Home() {
  const [username, setUsername] = useState<string | null | 'loading'>('loading');

  useEffect(() => {
    setUsername(getUsername());
  }, []);

  if (username === 'loading') return null;

  if (!username) {
    return (
      <AuthModal
        onAuth={name => { saveUsername(name); setUsername(name); }}
      />
    );
  }

  return <LeaderboardApp username={username} />;
}
