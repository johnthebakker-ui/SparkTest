import { NextResponse } from 'next/server';
import { initDb } from '@/lib/db';
import { getRecommendationsForUser } from '@/lib/recommendations';
import { getSession } from '@/lib/auth';

export async function GET() {
  await initDb();
  const user = await getSession();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const movies = getRecommendationsForUser(user.id, 24);
  return NextResponse.json({ movies });
}
