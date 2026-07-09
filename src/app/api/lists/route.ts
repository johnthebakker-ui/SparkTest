import { NextRequest, NextResponse } from 'next/server';
import { db, initDb } from '@/lib/db';
import { getSession, generateId } from '@/lib/auth';

export async function POST(req: NextRequest) {
  await initDb();
  const user = await getSession(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { title, description, isPublic, isRanked, tags } = await req.json();
  if (!title) return NextResponse.json({ error: 'Title required' }, { status: 400 });

  const list = {
    id: generateId(),
    userId: user.id,
    title,
    description: description || '',
    isPublic: isPublic !== false,
    isRanked: !!isRanked,
    collaborative: false,
    tags: tags || [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  db.data.lists.push(list);

  db.data.activities.push({
    id: generateId(),
    userId: user.id,
    type: 'list',
    targetId: list.id,
    listId: list.id,
    meta: { title: list.title },
    createdAt: list.createdAt,
  });

  await db.write();
  return NextResponse.json({ list });
}

export async function GET(req: NextRequest) {
  await initDb();
  const user = await getSession(req);
  const userId = req.nextUrl.searchParams.get('userId');
  const mine = req.nextUrl.searchParams.get('mine');

  let lists = db.data.lists;
  if (mine && user) lists = lists.filter((l) => l.userId === user.id);
  else if (userId) lists = lists.filter((l) => l.userId === userId);
  else lists = lists.filter((l) => l.isPublic);

  const enriched = lists.map((l) => {
    const u = db.data.users.find((u) => u.id === l.userId);
    const itemCount = db.data.listItems.filter((i) => i.listId === l.id).length;
    return { ...l, user: u ? { username: u.username, displayName: u.displayName, avatar: u.avatar } : null, itemCount };
  });

  return NextResponse.json({ lists: enriched.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()) });
}
