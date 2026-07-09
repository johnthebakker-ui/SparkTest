import { NextRequest, NextResponse } from 'next/server';
import { db, initDb } from '@/lib/db';
import { getSession, generateId } from '@/lib/auth';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await initDb();
  const user = await getSession(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;
  const list = db.data.lists.find((l) => l.id === id);
  if (!list) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  if (list.userId !== user.id && !list.collaborative) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const { movieId, note } = await req.json();
  if (!movieId) return NextResponse.json({ error: 'Missing movieId' }, { status: 400 });

  const maxOrder = Math.max(0, ...db.data.listItems.filter((i) => i.listId === id).map((i) => i.order));
  const item = {
    id: generateId(),
    listId: id,
    movieId: Number(movieId),
    order: maxOrder + 1,
    note: note || '',
    addedBy: user.id,
    addedAt: new Date().toISOString(),
  };

  db.data.listItems.push(item);
  list.updatedAt = new Date().toISOString();

  db.data.activities.push({
    id: generateId(),
    userId: user.id,
    type: 'list_add',
    targetId: item.id,
    listId: id,
    movieId: Number(movieId),
    meta: { listTitle: list.title },
    createdAt: item.addedAt,
  });

  await db.write();
  return NextResponse.json({ item });
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await initDb();
  const user = await getSession(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;
  const list = db.data.lists.find((l) => l.id === id);
  if (!list || list.userId !== user.id) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const { itemId, order, note } = await req.json();
  const item = db.data.listItems.find((i) => i.id === itemId && i.listId === id);
  if (!item) return NextResponse.json({ error: 'Item not found' }, { status: 404 });

  if (order !== undefined) item.order = Number(order);
  if (note !== undefined) item.note = note;
  list.updatedAt = new Date().toISOString();
  await db.write();
  return NextResponse.json({ item });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await initDb();
  const user = await getSession(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;
  const list = db.data.lists.find((l) => l.id === id);
  if (!list) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const { itemId } = await req.json();
  const item = db.data.listItems.find((i) => i.id === itemId && i.listId === id);
  if (!item) return NextResponse.json({ error: 'Item not found' }, { status: 404 });
  if (item.addedBy !== user.id && list.userId !== user.id) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  db.data.listItems = db.data.listItems.filter((i) => i.id !== itemId);
  list.updatedAt = new Date().toISOString();
  await db.write();
  return NextResponse.json({ success: true });
}
