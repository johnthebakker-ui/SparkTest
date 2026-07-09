import { NextRequest, NextResponse } from 'next/server';
import { db, initDb, getActivity } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET(req: NextRequest) {
  await initDb();
  const user = await getSession(req);
  const type = req.nextUrl.searchParams.get('type') || 'following'; // following | global | mine

  let userIds: string[] = [];
  if (type === 'mine' && user) userIds = [user.id];
  else if (type === 'following' && user) {
    const following = db.data.follows.filter((f) => f.followerId === user.id).map((f) => f.followingId);
    userIds = [user.id, ...following];
  } else {
    userIds = db.data.users.map((u) => u.id);
  }

  const activities = getActivity(userIds, 50).map((a) => {
    const u = db.data.users.find((usr) => usr.id === a.userId);
    const movie = a.movieId ? db.data.movies.find((m) => m.id === a.movieId) : null;
    const list = a.listId ? db.data.lists.find((l) => l.id === a.listId) : null;
    return { ...a, user: u ? { username: u.username, displayName: u.displayName, avatar: u.avatar } : null, movie, list };
  });

  return NextResponse.json({ activities });
}
