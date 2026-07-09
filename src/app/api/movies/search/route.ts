import { NextRequest, NextResponse } from 'next/server';
import { initDb, upsertMovie } from '@/lib/db';
import { searchMovies, getDemoMovies } from '@/lib/tmdb';

export async function GET(req: NextRequest) {
  await initDb();
  const q = req.nextUrl.searchParams.get('q') || '';
  if (!q) return NextResponse.json({ movies: [] });
  try {
    const movies = await searchMovies(q);
    movies.forEach((m) => upsertMovie(m));
    await (await import('@/lib/db')).db.write();
    return NextResponse.json({ movies });
  } catch {
    const demos = getDemoMovies().filter((m) => m.title.toLowerCase().includes(q.toLowerCase()));
    return NextResponse.json({ movies: demos });
  }
}
