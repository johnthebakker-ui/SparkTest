import { NextResponse } from 'next/server';
import { initDb, upsertMovie } from '@/lib/db';
import { getPopularMovies, getDemoMovies } from '@/lib/tmdb';

export async function GET() {
  await initDb();
  try {
    const movies = await getPopularMovies();
    movies.forEach((m) => upsertMovie(m));
    await (await import('@/lib/db')).db.write();
    return NextResponse.json({ movies });
  } catch {
    const demos = getDemoMovies();
    demos.forEach((m) => upsertMovie(m));
    await (await import('@/lib/db')).db.write();
    return NextResponse.json({ movies: demos });
  }
}
