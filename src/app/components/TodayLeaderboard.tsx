'use client';

import { useState, useEffect } from 'react';
import { fetchTodayPlayers } from '@/lib/sheets';
import { getTodayKeyET } from '@/lib/timeUtils';
import type { PlayerRow } from '@/lib/sheets';
import styles from './TodayLeaderboard.module.css';

interface Props {
  currentUsername: string;
}

const MEDALS = ['🥇', '🥈', '🥉'];

export default function TodayLeaderboard({ currentUsername }: Props) {
  const [players, setPlayers] = useState<PlayerRow[]>([]);
  const [loading, setLoading] = useState(true);

  const todayKey = getTodayKeyET();

  useEffect(() => {
    fetchTodayPlayers(todayKey).then(data => {
      setPlayers(data);
      setLoading(false);
    });
  }, [todayKey]);

  if (loading) {
    return <p className={styles.loading}>Loading today&apos;s scores…</p>;
  }

  if (players.length === 0) {
    return (
      <div className={styles.empty}>
        No scores submitted yet today. Be the first!
      </div>
    );
  }

  return (
    <div className={styles.wrapper}>
      <p className={styles.date}>{players[0].entries[0].dateLabel}</p>
      <ul className={styles.list}>
        {players.map((player, i) => {
          const isMe = player.username === currentUsername;
          const entry = player.entries[0];
          return (
            <li key={player.username} className={`${styles.card} ${isMe ? styles.myCard : ''}`}>
              <div className={styles.topRow}>
                <span className={styles.rank}>
                  {MEDALS[i] ?? <span className={styles.rankNum}>{i + 1}</span>}
                </span>
                <span className={styles.name}>
                  {player.username}
                  {isMe && <span className={styles.youBadge}>you</span>}
                </span>
                <span className={styles.score}>{entry.finalScore}</span>
              </div>
              <div className={styles.rounds}>
                {entry.roundScores.map((s, j) => (
                  <span key={j} className={styles.chip}>{s}</span>
                ))}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
