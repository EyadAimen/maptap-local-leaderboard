'use client';

import type { DayEntry } from '@/lib/storage';
import styles from './Leaderboard.module.css';

interface PlayerRow {
  username: string;
  entries: DayEntry[];
  totalScore: number;
}

interface Props {
  // For now this is just the current user's own data.
  // When the DB is wired up, this will be an array of all players.
  players: PlayerRow[];
  currentUsername: string;
}

const MEDALS = ['🥇', '🥈', '🥉'];

export default function Leaderboard({ players, currentUsername }: Props) {
  const sorted = [...players].sort((a, b) => b.totalScore - a.totalScore);

  if (sorted.length === 0) {
    return (
      <div className={styles.empty}>
        No scores yet. Submit your first score to appear here!
      </div>
    );
  }

  return (
    <div className={styles.wrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>#</th>
            <th>Player</th>
            <th>Total</th>
            <th>Avg / Day</th>
            <th>Days</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((player, i) => {
            const isMe = player.username === currentUsername;
            const daysPlayed = player.entries.length;
            const avgPerDay =
              daysPlayed > 0 ? player.totalScore / daysPlayed : 0;
            return (
              <tr key={player.username} className={isMe ? styles.myRow : ''}>
                <td className={styles.rank}>
                  {MEDALS[i] ?? <span className={styles.rankNum}>{i + 1}</span>}
                </td>
                <td className={styles.name}>
                  <span className={styles.nameText}>{player.username}</span>
                  {isMe && <span className={styles.youBadge}>you</span>}
                </td>
                <td className={styles.total}>{player.totalScore}</td>
                <td className={styles.avg}>
                  {daysPlayed > 0 ? Math.round(avgPerDay).toLocaleString() : '—'}
                </td>
                <td className={styles.days}>{player.entries.length}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
