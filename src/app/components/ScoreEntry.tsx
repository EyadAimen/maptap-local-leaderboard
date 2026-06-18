'use client';

import { useState, useEffect } from 'react';
import { parseMaptapMessage } from '@/lib/scoreParser';
import { getTodayKeyET } from '@/lib/timeUtils';
import { submitScore, checkTodayEntry } from '@/lib/sheets';
import type { DayEntry } from '@/lib/storage';
import styles from './ScoreEntry.module.css';

interface Props {
  username: string;
  onEntryAdded: () => void;
}

type Status = 'checking' | 'open' | 'done';

export default function ScoreEntry({ username, onEntryAdded }: Props) {
  const [status, setStatus] = useState<Status>('checking');
  const [existingEntry, setExistingEntry] = useState<DayEntry | null>(null);
  const [message, setMessage] = useState('');
  const [preview, setPreview] = useState<ReturnType<typeof parseMaptapMessage>>(null);
  const [parseError, setParseError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const todayKey = getTodayKeyET();

  useEffect(() => {
    checkTodayEntry(username, todayKey).then(entry => {
      if (entry) {
        setExistingEntry(entry);
        setStatus('done');
      } else {
        setStatus('open');
      }
    });
  }, [username, todayKey]);

  function handleChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    const val = e.target.value;
    setMessage(val);
    setSubmitError('');
    if (!val.trim()) { setPreview(null); setParseError(''); return; }
    const parsed = parseMaptapMessage(val);
    if (parsed) { setPreview(parsed); setParseError(''); }
    else { setPreview(null); setParseError('Could not read score. Paste the full MapTap result.'); }
  }

  async function handleSubmit() {
    if (!preview) return;
    setSubmitting(true);
    setSubmitError('');
    const entry: DayEntry = {
      dateKey: todayKey,
      dateLabel: preview.date,
      finalScore: preview.finalScore,
      roundScores: preview.roundScores,
      submittedAt: new Date().toISOString(),
    };
    try {
      await submitScore(username, entry);
      setExistingEntry(entry);
      setStatus('done');
      setMessage('');
      setPreview(null);
      onEntryAdded();
    } catch {
      setSubmitError('Failed to save score. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (status === 'checking') {
    return <div className={styles.wrapper}><p className={styles.hint}>Checking today&apos;s entry…</p></div>;
  }

  if (status === 'done' && existingEntry) {
    return (
      <div className={styles.wrapper}>
        <div className={styles.alreadyDone}>
          <span className={styles.checkmark}>✓</span>
          <p>Score already submitted for today ({existingEntry.dateLabel}).</p>
          <div className={styles.rounds}>
            {existingEntry.roundScores.map((s, i) => (
              <span key={i} className={styles.roundChip}>{s}</span>
            ))}
          </div>
          <p className={styles.score}>{existingEntry.finalScore}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.wrapper}>
      <h2 className={styles.heading}>Submit Today&apos;s Score</h2>
      <p className={styles.hint}>Paste your full MapTap result message below.</p>

      <textarea
        className={styles.textarea}
        placeholder={`www.maptap.gg June 18\n82🙂 96🔥 95🏅 81🌞 72🙂\nFinal score: 827`}
        value={message}
        onChange={handleChange}
        rows={5}
        disabled={submitting}
      />

      {parseError && <p className={styles.error}>{parseError}</p>}

      {preview && (
        <div className={styles.preview}>
          <p className={styles.previewDate}>{preview.date}</p>
          <div className={styles.rounds}>
            {preview.roundScores.map((s, i) => (
              <span key={i} className={styles.roundChip}>{s}</span>
            ))}
          </div>
          <p className={styles.finalScore}>
            Final: <span>{preview.finalScore}</span>
          </p>
        </div>
      )}

      {submitError && <p className={styles.error}>{submitError}</p>}

      <button
        className={styles.btn}
        disabled={!preview || submitting}
        onClick={handleSubmit}
      >
        {submitting ? 'Saving…' : 'Submit Score'}
      </button>
    </div>
  );
}
