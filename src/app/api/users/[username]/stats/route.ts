import { NextResponse } from 'next/server';
import { db, initDb, getUserByUsername, getWatchHistory, getReviewsByUser } from '@/lib/db';

export async function GET(_req: Request, { params }: { params: Promise<{ username: string }> }) {
  await initDb();
  const { username } = await params;
  const user = getUserByUsername(username.toLowerCase());
  if (!user) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const watches = getWatchHistory(user.id);
  const reviews = getReviewsByUser(user.id);

  const totalRuntime = watches.reduce((sum, w) => {
    const m = db.data.movies.find((m) => m.id === w.movieId);
    return sum + (m?.runtime || 0);
  }, 0);

  const genreCounts: Record<string, number> = {};
  watches.forEach((w) => {
    const m = db.data.movies.find((movie) => movie.id === w.movieId);
    m?.genres.forEach((g) => (genreCounts[g] = (genreCounts[g] || 0) + 1));
  });

  const yearlyCounts: Record<string, number> = {};
  watches.forEach((w) => {
    const year = w.watchedAt.slice(0, 4);
    yearlyCounts[year] = (yearlyCounts[year] || 0) + 1;
  });

  const monthlyActivity: Record<string, number> = {};
  watches.forEach((w) => {
    const month = w.watchedAt.slice(0, 7);
    monthlyActivity[month] = (monthlyActivity[month] || 0) + 1;
  });
  reviews.forEach((r) => {
    const month = r.createdAt.slice(0, 7);
    monthlyActivity[month] = (monthlyActivity[month] || 0) + 1;
  });

  const ratingsDistribution = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]; // 1-10
  reviews.forEach((r) => {
    const idx = Math.min(Math.max(Math.round(r.rating * 2) - 1, 0), 9);
    ratingsDistribution[idx]++;
  });

  const avgRating = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;

  return NextResponse.json({
    totalRuntime,
    totalWatches: watches.length,
    totalReviews: reviews.length,
    avgRating: Math.round(avgRating * 10) / 10,
    genreCounts: Object.entries(genreCounts).sort((a, b) => b[1] - a[1]),
    yearlyCounts: Object.entries(yearlyCounts).sort((a, b) => a[0].localeCompare(b[0])),
    monthlyActivity: Object.entries(monthlyActivity).sort((a, b) => a[0].localeCompare(b[0])),
    ratingsDistribution,
  });
}
