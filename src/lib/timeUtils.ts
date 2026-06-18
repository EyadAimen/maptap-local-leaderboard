// Maptap scores are entered at 12:00 AM US Eastern Time.
// We allow submission in the window: 12:00 AM – 11:59 PM ET on any given day.
// "Today in ET" is also the canonical date key used to prevent duplicate entries.

export function getNowInET(): Date {
  // Use Intl to get the current wall-clock time in America/New_York
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const parts = Object.fromEntries(
    formatter.formatToParts(new Date()).map(p => [p.type, p.value])
  );
  return new Date(
    `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:00`
  );
}

// Returns "YYYY-MM-DD" in ET — used as the daily entry key
export function getTodayKeyET(): string {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const parts = Object.fromEntries(
    formatter.formatToParts(new Date()).map(p => [p.type, p.value])
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}

// Score entry is allowed any time on the ET day (the game resets at midnight ET)
export function isEntryAllowedNow(): boolean {
  // Always allowed as long as we know today's date — restriction is one per day,
  // not a specific hour. The "12AM" is when the new puzzle drops; users can paste
  // their result any time during that ET calendar day.
  return true;
}

// Returns ET hour (0-23) — kept for display purposes
export function getETHour(): number {
  return getNowInET().getHours();
}
