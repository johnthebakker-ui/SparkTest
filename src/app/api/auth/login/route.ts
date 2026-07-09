import { NextRequest, NextResponse } from 'next/server';
import { initDb, getUserByEmail } from '@/lib/db';
import { comparePassword, createToken, setSession } from '@/lib/auth';

export async function POST(req: NextRequest) {
  await initDb();
  const { email, password } = await req.json();
  if (!email || !password) {
    return NextResponse.json({ error: 'Missing credentials' }, { status: 400 });
  }

  const user = getUserByEmail(email.toLowerCase());
  if (!user) {
    return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
  }

  const valid = await comparePassword(password, user.passwordHash);
  if (!valid) {
    return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
  }

  const token = await createToken(user);
  await setSession(token);

  return NextResponse.json({ user: { id: user.id, username: user.username, displayName: user.displayName, email: user.email, avatar: user.avatar } });
}
