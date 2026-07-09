import { NextResponse } from 'next/server';
import { initDb } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET() {
  await initDb();
  const user = await getSession();
  if (!user) return NextResponse.json({ user: null }, { status: 401 });
  return NextResponse.json({ user: { id: user.id, username: user.username, displayName: user.displayName, email: user.email, avatar: user.avatar, bio: user.bio, theme: user.theme } });
}
