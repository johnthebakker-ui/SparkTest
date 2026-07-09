import { NextRequest, NextResponse } from 'next/server';
import { db, initDb, getUserByEmail, getUserByUsername, upsertMovie, User } from '@/lib/db';
import { hashPassword, createToken, setSession, generateId } from '@/lib/auth';
import { getDemoMovies } from '@/lib/tmdb';

export async function POST(req: NextRequest) {
  await initDb();
  const body = await req.json();
  const { username, email, password, displayName } = body;

  if (!username || !email || !password) {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
  }

  if (getUserByUsername(username)) {
    return NextResponse.json({ error: 'Username taken' }, { status: 409 });
  }
  if (getUserByEmail(email)) {
    return NextResponse.json({ error: 'Email already registered' }, { status: 409 });
  }

  const user: User = {
    id: generateId(),
    username: username.toLowerCase(),
    displayName: displayName || username,
    email: email.toLowerCase(),
    passwordHash: await hashPassword(password),
    bio: '',
    avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${username}&backgroundColor=1e293b`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    theme: 'dark',
  };

  db.data.users.push(user);

  // Seed demo movies if empty
  if (db.data.movies.length === 0) {
    const demos = getDemoMovies();
    demos.forEach((m) => upsertMovie(m));
  }

  await db.write();

  const token = await createToken(user);
  await setSession(token);

  return NextResponse.json({ user: { id: user.id, username: user.username, displayName: user.displayName, email: user.email, avatar: user.avatar } });
}
