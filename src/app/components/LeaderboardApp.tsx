'use client';

import { useState, useEffect, useCallback } from 'react';
import ScoreEntry from './ScoreEntry';
import Leaderboard from './Leaderboard';
import TodayLeaderboard from './TodayLeaderboard';
import { fetchAllPlayers } from '@/lib/sheets';
import type { PlayerRow } from '@/lib/sheets';
import styles from './LeaderboardApp.module.css';

type Tab = 'enter' | 'today' | 'leaderboard';

interface Props {
  username: string;
}

export default function LeaderboardApp({ username }: Props) {
  const [tab, setTab] = useState<Tab>('enter');
  const [players, setPlayers] = useState<PlayerRow[]>([]);
  const [loadingBoard, setLoadingBoard] = useState(false);

  const loadPlayers = useCallback(async () => {
    setLoadingBoard(true);
    try {
      setPlayers(await fetchAllPlayers());
    } finally {
      setLoadingBoard(false);
    }
  }, []);

  useEffect(() => {
    if (tab === 'leaderboard') loadPlayers();
  }, [tab, loadPlayers]);

  return (
    <div className={styles.root}>
      <header className={styles.header}>
        <h1 className={styles.logo}>MapTap</h1>
        <span className={styles.userTag}>{username}</span>
      </header>

      <nav className={styles.tabs}>
        <button
          className={`${styles.tab} ${tab === 'enter' ? styles.active : ''}`}
          onClick={() => setTab('enter')}
        >
          Enter Score
        </button>
        <button
          className={`${styles.tab} ${tab === 'today' ? styles.active : ''}`}
          onClick={() => setTab('today')}
        >
          Today
        </button>
        <button
          className={`${styles.tab} ${tab === 'leaderboard' ? styles.active : ''}`}
          onClick={() => setTab('leaderboard')}
        >
          All-Time
        </button>
      </nav>

      <main className={styles.content}>
        {tab === 'enter' ? (
          <ScoreEntry username={username} onEntryAdded={() => {}} />
        ) : tab === 'today' ? (
          <TodayLeaderboard currentUsername={username} />
        ) : loadingBoard ? (
          <p className={styles.loading}>Loading leaderboard…</p>
        ) : (
          <Leaderboard players={players} currentUsername={username} />
        )}
      </main>
    </div>
  );
}
