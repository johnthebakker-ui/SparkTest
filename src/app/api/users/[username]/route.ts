import { NextResponse } from 'next/server';
import { db, initDb, getUserByUsername, getReviewsByUser, getWatchHistory, getListsByUser, getFollowers, getFollowing } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET(_req: Request, { params }: { params: Promise<{ username: string }> }) {
  await initDb();
  const { username } = await params;
  const user = getUserByUsername(username.toLowerCase());
  if (!user) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const session = await getSession();
  const isMe = session?.id === user.id;
  const isFollowing = session ? db.data.follows.some((f) => f.followerId === session.id && f.followingId === user.id) : false;

  const reviews = getReviewsByUser(user.id).map((r) => {
    const movie = db.data.movies.find((m) => m.id === r.movieId);
    return { ...r, movie };
  });

  const watchHistory = getWatchHistory(user.id).map((w) => {
    const movie = db.data.movies.find((m) => m.id === w.movieId);
    return { ...w, movie };
  });

  const lists = getListsByUser(user.id).filter((l) => l.isPublic || isMe).map((l) => {
    const itemCount = db.data.listItems.filter((i) => i.listId === l.id).length;
    return { ...l, itemCount };
  });

  return NextResponse.json({
    user: {
      id: user.id,
      username: user.username,
      displayName: user.displayName,
      bio: user.bio,
      avatar: user.avatar,
      createdAt: user.createdAt,
    },
    stats: {
      reviews: reviews.length,
      watched: watchHistory.length,
      lists: lists.length,
      followers: getFollowers(user.id).length,
      following: getFollowing(user.id).length,
    },
    reviews,
    watchHistory: watchHistory.slice(0, 20),
    lists,
    isMe,
    isFollowing,
  });
}
