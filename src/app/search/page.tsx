'use client';

import { Suspense } from 'react';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import MovieCard from '@/components/MovieCard';
import { Movie } from '@/lib/db';
import { Search, Loader2 } from 'lucide-react';

function SearchResults() {
  const q = useSearchParams().get('q') || '';
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!q) return;
    setLoading(true);
    fetch(`/api/movies/search?q=${encodeURIComponent(q)}`)
      .then((r) => r.json())
      .then((d) => { setMovies(d.movies || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [q]);

  return (
    <>
      <h1 className="mb-6 text-2xl font-bold text-white flex items-center gap-2">
        <Search className="h-5 w-5 text-rose-500" /> Results for &ldquo;{q}&rdquo;
      </h1>
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-rose-500" />
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {movies.map((m) => <MovieCard key={m.id} movie={m} />)}
          {movies.length === 0 && <p className="col-span-full text-slate-400">No movies found.</p>}
        </div>
      )}
    </>
  );
}

export default function SearchPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <Suspense fallback={<div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-rose-500" /></div>}>
        <SearchResults />
      </Suspense>
    </div>
  );
}
