import { NextRequest, NextResponse } from 'next/server';
import { db, initDb } from '@/lib/db';
import { getSession, generateId } from '@/lib/auth';

export async function POST(req: NextRequest) {
  await initDb();
  const user = await getSession(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { movieId, rating, source, rewatch } = await req.json();
  if (!movieId) return NextResponse.json({ error: 'Missing movieId' }, { status: 400 });

  const entry = {
    id: generateId(),
    userId: user.id,
    movieId: Number(movieId),
    watchedAt: new Date().toISOString(),
    rewatch: !!rewatch,
    rating: rating ? Number(rating) : null,
    source: source || null,
  };

  db.data.watchEntries.push(entry);

  db.data.activities.push({
    id: generateId(),
    userId: user.id,
    type: 'watch',
    targetId: entry.id,
    movieId: Number(movieId),
    meta: { rewatch: !!rewatch, rating: entry.rating },
    createdAt: entry.watchedAt,
  });

  await db.write();
  return NextResponse.json({ entry });
}

export async function GET(req: NextRequest) {
  await initDb();
  const user = await getSession(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const movieId = req.nextUrl.searchParams.get('movieId');
  let entries = db.data.watchEntries.filter((w) => w.userId === user.id);
  if (movieId) entries = entries.filter((w) => w.movieId === Number(movieId));

  return NextResponse.json({ entries: entries.sort((a, b) => new Date(b.watchedAt).getTime() - new Date(a.watchedAt).getTime()) });
}

export async function DELETE(req: NextRequest) {
  await initDb();
  const user = await getSession(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await req.json();
  db.data.watchEntries = db.data.watchEntries.filter((w) => w.id !== id || w.userId !== user.id);
  await db.write();
  return NextResponse.json({ success: true });
}
