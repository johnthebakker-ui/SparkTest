'use client';

import { useEffect, useState } from 'react';
import MovieCard from '@/components/MovieCard';
import { Movie } from '@/lib/db';
import { TrendingUp, Flame, Clapperboard } from 'lucide-react';

export default function Home() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/movies/popular')
      .then((r) => r.json())
      .then((d) => { setMovies(d.movies || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="relative mb-10 overflow-hidden rounded-2xl bg-gradient-to-br from-rose-900 to-slate-900 p-8 md:p-12">
        <div className="relative z-10 max-w-2xl">
          <h1 className="text-3xl md:text-5xl font-bold text-white mb-4">Track everything you watch.</h1>
          <p className="text-slate-300 text-lg mb-6">CineTrack is your personal movie diary. Rate, review, build lists, and discover your next favorite film with intelligent recommendations.</p>
          <div className="flex flex-wrap gap-4">
            <a href="/register" className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-900 hover:bg-slate-200 transition">Get Started — Free</a>
            <a href="/discover" className="rounded-full bg-slate-800/50 border border-slate-600 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800 transition">Discover</a>
          </div>
        </div>
        <div className="absolute -bottom-10 -right-10 opacity-20">
          <Clapperboard className="h-64 w-64 text-white" />
        </div>
      </div>

      <div className="flex items-center gap-2 mb-6">
        <Flame className="h-5 w-5 text-rose-500" />
        <h2 className="text-xl font-bold text-white">Popular Right Now</h2>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="aspect-[2/3] rounded-xl bg-slate-900 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {movies.map((m) => (
            <MovieCard key={m.id} movie={m} />
          ))}
        </div>
      )}
    </div>
  );
}
