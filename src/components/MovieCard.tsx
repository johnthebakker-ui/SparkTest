'use client';

import Link from 'next/link';
import { Star, Calendar } from 'lucide-react';
import { Movie } from '@/lib/db';

export default function MovieCard({ movie }: { movie: Movie }) {
  return (
    <Link href={`/movies/${movie.id}`} className="group relative flex flex-col gap-2 rounded-xl bg-slate-900 border border-slate-800 overflow-hidden hover:border-slate-600 transition-all duration-300 hover:shadow-xl hover:shadow-rose-900/10">
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-slate-800">
        {movie.posterPath ? (
          <img src={movie.posterPath} alt={movie.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
        ) : (
          <div className="flex h-full items-center justify-center text-slate-600">No poster</div>
        )}
        <div className="absolute top-2 right-2 flex items-center gap-1 rounded-md bg-slate-950/80 px-2 py-1 text-xs font-semibold text-amber-400 backdrop-blur-sm">
          <Star className="h-3 w-3 fill-amber-400" />
          {movie.voteAverage.toFixed(1)}
        </div>
      </div>
      <div className="p-3">
        <h3 className="truncate text-sm font-semibold text-white group-hover:text-rose-400 transition">{movie.title}</h3>
        <div className="mt-1 flex items-center gap-2 text-xs text-slate-400">
          <Calendar className="h-3 w-3" />
          {movie.releaseDate ? movie.releaseDate.slice(0, 4) : 'N/A'}
          <span className="text-slate-600">•</span>
          <span className="truncate">{movie.genres.slice(0, 2).join(', ')}</span>
        </div>
      </div>
    </Link>
  );
}
