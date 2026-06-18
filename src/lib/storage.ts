// localStorage stores ONLY the username.
// All score data lives in Google Sheets.

export interface DayEntry {
  dateKey: string;    // "YYYY-MM-DD" in ET
  dateLabel: string;  // "June 18"
  finalScore: number;
  roundScores: number[];
  submittedAt: string;
}

const USERNAME_KEY = 'maptap_username';

export function getUsername(): string | null {
  try {
    return localStorage.getItem(USERNAME_KEY);
  } catch {
    return null;
  }
}

export function saveUsername(username: string): void {
  localStorage.setItem(USERNAME_KEY, username);
}

export function clearUsername(): void {
  localStorage.removeItem(USERNAME_KEY);
}
