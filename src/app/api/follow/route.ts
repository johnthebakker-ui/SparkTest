import { NextRequest, NextResponse } from 'next/server';
import { db, initDb } from '@/lib/db';
import { getSession, generateId } from '@/lib/auth';

export async function POST(req: NextRequest) {
  await initDb();
  const user = await getSession(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { targetId } = await req.json();
  if (!targetId || targetId === user.id) return NextResponse.json({ error: 'Invalid target' }, { status: 400 });

  const existing = db.data.follows.find((f) => f.followerId === user.id && f.followingId === targetId);
  if (existing) return NextResponse.json({ success: true });

  db.data.follows.push({
    id: generateId(),
    followerId: user.id,
    followingId: targetId,
    createdAt: new Date().toISOString(),
  });

  db.data.activities.push({
    id: generateId(),
    userId: user.id,
    type: 'follow',
    targetId,
    meta: {},
    createdAt: new Date().toISOString(),
  });

  await db.write();
  return NextResponse.json({ success: true });
}

export async function DELETE(req: NextRequest) {
  await initDb();
  const user = await getSession(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { targetId } = await req.json();
  db.data.follows = db.data.follows.filter((f) => !(f.followerId === user.id && f.followingId === targetId));
  await db.write();
  return NextResponse.json({ success: true });
}
