import { NextRequest, NextResponse } from 'next/server';
import { db, initDb, getReviewsForMovie } from '@/lib/db';
import { getSession, generateId } from '@/lib/auth';

export async function POST(req: NextRequest) {
  await initDb();
  const user = await getSession(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { movieId, rating, text, containsSpoilers } = await req.json();
  if (!movieId || !rating) return NextResponse.json({ error: 'Missing fields' }, { status: 400 });

  const existing = db.data.reviews.find((r) => r.userId === user.id && r.movieId === Number(movieId));
  if (existing) {
    existing.rating = Number(rating);
    existing.text = text || '';
    existing.containsSpoilers = !!containsSpoilers;
    existing.updatedAt = new Date().toISOString();
  } else {
    db.data.reviews.push({
      id: generateId(),
      userId: user.id,
      movieId: Number(movieId),
      rating: Number(rating),
      text: text || '',
      containsSpoilers: !!containsSpoilers,
      likes: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  }

  await db.write();
  return NextResponse.json({ success: true });
}

export async function GET(req: NextRequest) {
  await initDb();
  const movieId = req.nextUrl.searchParams.get('movieId');
  const userId = req.nextUrl.searchParams.get('userId');
  let reviews = db.data.reviews;
  if (movieId) reviews = reviews.filter((r) => r.movieId === Number(movieId));
  if (userId) reviews = reviews.filter((r) => r.userId === userId);

  const enriched = reviews.map((r) => {
    const u = db.data.users.find((u) => u.id === r.userId);
    return { ...r, user: u ? { username: u.username, displayName: u.displayName, avatar: u.avatar } : null };
  });

  return NextResponse.json({ reviews: enriched.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()) });
}
