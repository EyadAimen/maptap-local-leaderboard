'use client';

import { useState } from 'react';
import { saveUsername } from '@/lib/storage';
import { registerUser } from '@/lib/sheets';
import styles from './AuthModal.module.css';

interface Props {
  onAuth: (username: string) => void;
}

export default function AuthModal({ onAuth }: Props) {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    const name = value.trim();
    if (!name) { setError('Please enter a username.'); return; }
    if (name.length < 2 || name.length > 24) { setError('Username must be 2–24 characters.'); return; }

    setLoading(true);
    try {
      await registerUser(name);
      saveUsername(name);
      onAuth(name);
    } catch {
      setError('Could not connect. Check your internet and try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <h1 className={styles.title}>MapTap Leaderboard</h1>
        <p className={styles.subtitle}>Enter your username to continue</p>
        <form onSubmit={handleSubmit} className={styles.form}>
          <input
            className={styles.input}
            type="text"
            placeholder="Username"
            value={value}
            onChange={e => { setValue(e.target.value); setError(''); }}
            autoFocus
            maxLength={24}
            disabled={loading}
          />
          {error && <p className={styles.error}>{error}</p>}
          <button type="submit" className={styles.btn} disabled={loading}>
            {loading ? 'Connecting…' : 'Continue'}
          </button>
        </form>
      </div>
    </div>
  );
}
