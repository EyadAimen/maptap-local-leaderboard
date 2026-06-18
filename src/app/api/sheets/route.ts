import { NextRequest } from 'next/server';

const WEBAPP_URL = process.env.SHEETS_WEBAPP_URL!;

// Proxy all requests to the Apps Script web app.
// GET  /api/sheets?action=getAll
// GET  /api/sheets?action=getUser&username=Alice
// POST /api/sheets  body: { action, username, dateKey, dateLabel, finalScore, roundScores }

export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams.toString();
  const url = `${WEBAPP_URL}${params ? '?' + params : ''}`;

  const res = await fetch(url, { cache: 'no-store' });
  const data = await res.json();
  return Response.json(data);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const res = await fetch(WEBAPP_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  return Response.json(data);
}
