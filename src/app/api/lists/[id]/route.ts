import { NextRequest, NextResponse } from 'next/server';
import { db, initDb } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await initDb();
  const { id } = await params;
  const list = db.data.lists.find((l) => l.id === id);
  if (!list) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  if (!list.isPublic) {
    const user = await getSession();
    if (!user || user.id !== list.userId) return NextResponse.json({ error: 'Private' }, { status: 403 });
  }

  const items = db.data.listItems
    .filter((i) => i.listId === id)
    .sort((a, b) => a.order - b.order)
    .map((i) => {
      const movie = db.data.movies.find((m) => m.id === i.movieId);
      return { ...i, movie };
    });

  const owner = db.data.users.find((u) => u.id === list.userId);
  return NextResponse.json({
    list: { ...list, owner: owner ? { username: owner.username, displayName: owner.displayName, avatar: owner.avatar } : null },
    items,
  });
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await initDb();
  const user = await getSession(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;
  const list = db.data.lists.find((l) => l.id === id);
  if (!list || list.userId !== user.id) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const body = await req.json();
  if (body.title !== undefined) list.title = body.title;
  if (body.description !== undefined) list.description = body.description;
  if (body.isPublic !== undefined) list.isPublic = body.isPublic;
  if (body.isRanked !== undefined) list.isRanked = body.isRanked;
  if (body.tags !== undefined) list.tags = body.tags;
  list.updatedAt = new Date().toISOString();
  await db.write();
  return NextResponse.json({ list });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await initDb();
  const user = await getSession();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;
  const list = db.data.lists.find((l) => l.id === id);
  if (!list || list.userId !== user.id) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  db.data.lists = db.data.lists.filter((l) => l.id !== id);
  db.data.listItems = db.data.listItems.filter((i) => i.listId !== id);
  await db.write();
  return NextResponse.json({ success: true });
}
