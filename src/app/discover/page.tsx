'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/components/AuthProvider';
import MovieCard from '@/components/MovieCard';
import { Movie } from '@/lib/db';
import { Sparkles, Loader2, TrendingUp } from 'lucide-react';
import Link from 'next/link';

export default function DiscoverPage() {
  const { user } = useAuth();
  const [recs, setRecs] = useState<Movie[]>([]);
  const [popular, setPopular] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/movies/popular').then(r => r.json()).then(d => setPopular(d.movies || []));
    if (user) {
      fetch('/api/recommendations').then(r => r.json()).then(d => { setRecs(d.movies || []); setLoading(false); }).catch(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [user]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-white flex items-center gap-2"><Sparkles className="h-6 w-6 text-rose-500" /> Discover</h1>

      {!user && (
        <div className="mb-8 rounded-xl border border-slate-800 bg-slate-900 p-6 text-center">
          <p className="text-slate-300">Sign in to get personalized recommendations based on your watch history and reviews.</p>
          <Link href="/register" className="mt-3 inline-block rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-500 transition">Create Account</Link>
        </div>
      )}

      {user && (
        <div className="mb-10">
          <h2 className="mb-4 text-lg font-bold text-white flex items-center gap-2"><TrendingUp className="h-5 w-5 text-amber-400" /> Recommended For You</h2>
          {loading ? (
            <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-rose-500" /></div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {recs.map(m => <MovieCard key={m.id} movie={m} />)}
              {recs.length === 0 && <p className="col-span-full text-slate-400">Watch and rate more movies to get recommendations.</p>}
            </div>
          )}
        </div>
      )}

      <h2 className="mb-4 text-lg font-bold text-white">Popular Movies</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {popular.map(m => <MovieCard key={m.id} movie={m} />)}
      </div>
    </div>
  );
}
