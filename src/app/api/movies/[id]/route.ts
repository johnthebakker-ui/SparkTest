import { NextResponse } from 'next/server';
import { initDb, getMovieById, upsertMovie, getReviewsForMovie } from '@/lib/db';
import { getMovieDetail } from '@/lib/tmdb';

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  await initDb();
  const { id } = await params;
  const movieId = Number(id);
  let movie = getMovieById(movieId);
  if (!movie) {
    try {
      const fetched = await getMovieDetail(movieId);
      if (fetched) {
        upsertMovie(fetched);
        await (await import('@/lib/db')).db.write();
        movie = fetched;
      }
    } catch { /* fallback to null */ }
  }
  if (!movie) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const resolvedReviews = await Promise.all(
    getReviewsForMovie(movieId).map(async (r) => {
      const { db } = await import('@/lib/db');
      const u = db.data.users.find((u) => u.id === r.userId);
      return { ...r, user: u ? { username: u.username, displayName: u.displayName, avatar: u.avatar } : null };
    })
  );

  return NextResponse.json({ movie, reviews: resolvedReviews });
}
