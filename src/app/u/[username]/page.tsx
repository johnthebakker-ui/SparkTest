'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import MovieCard from '@/components/MovieCard';
import StarRating from '@/components/StarRating';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { User, Calendar, Clock, Star, Film, List, Heart, MessageSquare, Eye, TrendingUp, Users, Link as LinkIcon, Loader2 } from 'lucide-react';
import Link from 'next/link';

const COLORS = ['#f43f5e', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4'];

export default function PublicProfile() {
  const { username } = useParams() as { username: string };
  const { user: me } = useAuth();
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [stats, setStats] = useState<any>(null);
  const [tab, setTab] = useState<'overview' | 'watches' | 'reviews' | 'lists'>('overview');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/users/${username}`).then(r => r.json()).then(d => {
      if (d.error) { router.push('/'); return; }
      setData(d); setLoading(false);
    });
    fetch(`/api/users/${username}/stats`).then(r => r.json()).then(s => setStats(s));
  }, [username, router]);

  const follow = async () => {
    if (!me) return router.push('/login');
    await fetch('/api/follow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetId: data.user.id }),
    });
    setData({ ...data, isFollowing: true, stats: { ...data.stats, followers: data.stats.followers + 1 } });
  };

  const unfollow = async () => {
    await fetch('/api/follow', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetId: data.user.id }),
    });
    setData({ ...data, isFollowing: false, stats: { ...data.stats, followers: data.stats.followers - 1 } });
  };

  if (loading) return (
    <div className="flex items-center justify-center py-32">
      <Loader2 className="h-10 w-10 animate-spin text-rose-500" />
    </div>
  );

  const user = data.user;
  const totalHours = Math.round((stats?.totalRuntime || 0) / 60);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 p-6 md:p-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-center">
          <img src={user.avatar} alt="" className="h-24 w-24 rounded-full border-2 border-slate-700 md:h-32 md:w-32" />
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-white">{user.displayName}</h1>
            <p className="text-slate-400">@{user.username}</p>
            {user.bio && <p className="mt-2 max-w-xl text-slate-300">{user.bio}</p>}
            <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-400">
              <span className="flex items-center gap-1"><Calendar className="h-4 w-4" /> Joined {new Date(user.createdAt).toLocaleDateString()}</span>
              <span className="flex items-center gap-1"><Film className="h-4 w-4" /> {data.stats.watched} watched</span>
              <span className="flex items-center gap-1"><MessageSquare className="h-4 w-4" /> {data.stats.reviews} reviews</span>
              <span className="flex items-center gap-1"><List className="h-4 w-4" /> {data.stats.lists} lists</span>
              <span className="flex items-center gap-1"><Users className="h-4 w-4" /> {data.stats.followers} followers</span>
              <span className="flex items-center gap-1"><Heart className="h-4 w-4" /> {data.stats.following} following</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {!data.isMe && (
              data.isFollowing ? (
                <button onClick={unfollow} className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 transition">Following</button>
              ) : (
                <button onClick={follow} className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-500 transition">Follow</button>
              )
            )}
            {data.isMe && (
              <Link href="/lists/new" className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 transition">New List</Link>
            )}
          </div>
        </div>
      </div>

      <div className="mt-6 flex gap-2 overflow-x-auto border-b border-slate-800 pb-1">
        {(['overview', 'watches', 'reviews', 'lists'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 text-sm font-medium capitalize transition ${tab === t ? 'border-b-2 border-rose-500 text-white' : 'text-slate-400 hover:text-slate-200'}`}>
            {t}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 text-center">
                <p className="text-2xl font-bold text-white">{data.stats.watched}</p>
                <p className="text-xs text-slate-400">Movies Watched</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 text-center">
                <p className="text-2xl font-bold text-white">{totalHours}h</p>
                <p className="text-xs text-slate-400">Time Spent</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 text-center">
                <p className="text-2xl font-bold text-white">{stats?.avgRating || 0}</p>
                <p className="text-xs text-slate-400">Avg Rating</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 text-center">
                <p className="text-2xl font-bold text-white">{data.stats.reviews}</p>
                <p className="text-xs text-slate-400">Reviews</p>
              </div>
            </div>

            {stats?.monthlyActivity && stats.monthlyActivity.length > 0 && (
              <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
                <h3 className="mb-4 text-sm font-bold text-white flex items-center gap-2"><TrendingUp className="h-4 w-4 text-rose-500" /> Activity</h3>
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats.monthlyActivity.map(([name, value]: [string, number]) => ({ name, value }))}>
                      <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                      <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} />
                      <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px', color: '#fff' }} />
                      <Bar dataKey="value" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
              <h3 className="mb-4 text-sm font-bold text-white">Recent Watches</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
                {data.watchHistory.slice(0, 6).map((w: any) => w.movie && <MovieCard key={w.id} movie={w.movie} />)}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            {stats?.genreCounts && stats.genreCounts.length > 0 && (
              <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
                <h3 className="mb-4 text-sm font-bold text-white">Top Genres</h3>
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={stats.genreCounts.slice(0, 7).map(([name, value]: [string, number]) => ({ name, value }))} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius="80%">
                        {stats.genreCounts.slice(0, 7).map((_e: any, i: number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px', color: '#fff' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
              <h3 className="mb-4 text-sm font-bold text-white">Recent Reviews</h3>
              <div className="space-y-3">
                {data.reviews.slice(0, 4).map((r: any) => (
                  <div key={r.id} className="rounded-lg bg-slate-950 p-3">
                    <Link href={`/movies/${r.movieId}`} className="text-sm font-semibold text-white hover:text-rose-400">{r.movie?.title}</Link>
                    <StarRating value={r.rating} readOnly size={12} />
                    <p className="mt-1 line-clamp-2 text-xs text-slate-400">{r.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'watches' && (
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {data.watchHistory.map((w: any) => w.movie && <MovieCard key={w.id} movie={w.movie} />)}
          {data.watchHistory.length === 0 && <p className="col-span-full text-slate-400">No watches yet.</p>}
        </div>
      )}

      {tab === 'reviews' && (
        <div className="mt-6 space-y-4">
          {data.reviews.map((r: any) => (
            <div key={r.id} className="rounded-xl border border-slate-800 bg-slate-900 p-4">
              <Link href={`/movies/${r.movieId}`} className="text-sm font-semibold text-white hover:text-rose-400">{r.movie?.title}</Link>
              <StarRating value={r.rating} readOnly size={14} />
              <p className="mt-2 text-sm text-slate-300">{r.text}</p>
            </div>
          ))}
          {data.reviews.length === 0 && <p className="text-slate-400">No reviews yet.</p>}
        </div>
      )}

      {tab === 'lists' && (
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          {data.lists.map((l: any) => (
            <Link key={l.id} href={`/lists/${l.id}`} className="group rounded-xl border border-slate-800 bg-slate-900 p-4 hover:border-slate-600 transition">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-white group-hover:text-rose-400 transition">{l.title}</h3>
                <span className="text-xs text-slate-400">{l.itemCount} items</span>
              </div>
              <p className="mt-1 text-xs text-slate-400 line-clamp-2">{l.description}</p>
              <div className="mt-2 flex gap-2">
                {l.tags.map((t: string) => <span key={t} className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] text-slate-300">{t}</span>)}
              </div>
            </Link>
          ))}
          {data.lists.length === 0 && <p className="col-span-full text-slate-400">No lists yet.</p>}
        </div>
      )}
    </div>
  );
}
