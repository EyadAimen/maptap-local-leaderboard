import type { DayEntry } from './storage';

export interface PlayerRow {
  username: string;
  entries: DayEntry[];
  totalScore: number;
}

// ── helpers ──────────────────────────────────────────────────────────────────

function entryFromRow(raw: string, username: string): DayEntry | null {
  // row format: "YYYY-MM-DD|dateLabel|finalScore|r1,r2,r3,..."
  const parts = raw.split('|');
  if (parts.length < 4) return null;
  const [dateKey, dateLabel, finalStr, roundsStr] = parts;
  return {
    dateKey,
    dateLabel,
    finalScore: parseInt(finalStr, 10),
    roundScores: roundsStr.split(',').map(Number),
    submittedAt: '',
  };
}

// ── API calls (all go through /api/sheets to keep the URL server-side) ───────

export async function registerUser(username: string): Promise<void> {
  await fetch('/api/sheets', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'registerUser', username }),
  });
}

export async function submitScore(
  username: string,
  entry: DayEntry
): Promise<void> {
  await fetch('/api/sheets', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'submitScore',
      username,
      dateKey: entry.dateKey,
      dateLabel: entry.dateLabel,
      finalScore: entry.finalScore,
      roundScores: entry.roundScores,
    }),
  });
}

export async function fetchAllPlayers(): Promise<PlayerRow[]> {
  const res = await fetch('/api/sheets?action=getAll', { cache: 'no-store' });
  const json = await res.json();
  if (!json.players) return [];

  return (json.players as { username: string; rows: string[] }[]).map(p => {
    const entries = p.rows
      .map(r => entryFromRow(r, p.username))
      .filter((e): e is DayEntry => e !== null);
    return {
      username: p.username,
      entries,
      totalScore: entries.reduce((s, e) => s + e.finalScore, 0),
    };
  });
}

export async function fetchUserEntries(username: string): Promise<DayEntry[]> {
  const res = await fetch(
    `/api/sheets?action=getUser&username=${encodeURIComponent(username)}`,
    { cache: 'no-store' }
  );
  const json = await res.json();
  if (!json.rows) return [];
  return (json.rows as string[])
    .map(r => entryFromRow(r, username))
    .filter((e): e is DayEntry => e !== null);
}

export async function fetchTodayPlayers(dateKey: string): Promise<PlayerRow[]> {
  const all = await fetchAllPlayers();
  return all
    .map(p => {
      const entry = p.entries.find(e => e.dateKey === dateKey);
      return entry
        ? { username: p.username, entries: [entry], totalScore: entry.finalScore }
        : null;
    })
    .filter((p): p is PlayerRow => p !== null)
    .sort((a, b) => b.totalScore - a.totalScore);
}

export async function checkTodayEntry(
  username: string,
  dateKey: string
): Promise<DayEntry | null> {
  const entries = await fetchUserEntries(username);
  return entries.find(e => e.dateKey === dateKey) ?? null;
}
