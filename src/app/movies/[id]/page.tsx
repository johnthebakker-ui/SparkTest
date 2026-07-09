'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import MovieCard from '@/components/MovieCard';
import StarRating from '@/components/StarRating';
import { Movie, Review } from '@/lib/db';
import { Calendar, Clock, Star, Eye, List, ArrowLeft, Loader2, Heart, MessageSquare } from 'lucide-react';
import Link from 'next/link';

export default function MovieDetailPage() {
  const { id } = useParams() as { id: string };
  const { user } = useAuth();
  const router = useRouter();
  const [movie, setMovie] = useState<Movie | null>(null);
  const [reviews, setReviews] = useState<(Review & { user: any })[]>([]);
  const [similar, setSimilar] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [myReview, setMyReview] = useState({ rating: 0, text: '', containsSpoilers: false });
  const [watched, setWatched] = useState(false);
  const [lists, setLists] = useState<any[]>([]);
  const [showListMenu, setShowListMenu] = useState(false);

  useEffect(() => {
    if (!id) return;
    fetch(`/api/movies/${id}`)
      .then((r) => r.json())
      .then((d) => {
        setMovie(d.movie);
        setReviews(d.reviews || []);
        setLoading(false);
      });
    fetch(`/api/watch?movieId=${id}`).then((r) => r.json()).then((d) => {
      setWatched(d.entries && d.entries.length > 0);
    });
  }, [id]);

  useEffect(() => {
    if (movie) {
      fetch('/api/movies/popular').then(r => r.json()).then(d => {
        const sim = (d.movies || []).filter((m: Movie) => m.id !== movie.id && m.genres.some(g => movie.genres.includes(g))).slice(0, 6);
        setSimilar(sim);
      });
    }
  }, [movie]);

  useEffect(() => {
    if (user) fetch('/api/lists?mine=true').then(r => r.json()).then(d => setLists(d.lists || []));
  }, [user]);

  const submitReview = async () => {
    if (!user) return router.push('/login');
    await fetch('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ movieId: Number(id), rating: myReview.rating, text: myReview.text, containsSpoilers: myReview.containsSpoilers }),
    });
    fetch(`/api/movies/${id}`).then(r => r.json()).then(d => setReviews(d.reviews || []));
  };

  const markWatched = async () => {
    if (!user) return router.push('/login');
    await fetch('/api/watch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ movieId: Number(id) }),
    });
    setWatched(true);
  };

  const addToList = async (listId: string) => {
    await fetch(`/api/lists/${listId}/items`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ movieId: Number(id) }),
    });
    setShowListMenu(false);
  };

  if (loading) return (
    <div className="flex items-center justify-center py-32">
      <Loader2 className="h-10 w-10 animate-spin text-rose-500" />
    </div>
  );

  if (!movie) return <div className="mx-auto max-w-7xl px-4 py-20 text-center text-slate-400">Movie not found.</div>;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <Link href="/" className="mb-4 inline-flex items-center gap-1 text-sm text-slate-400 hover:text-white transition">
        <ArrowLeft className="h-4 w-4" /> Back
      </Link>

      <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
        {movie.backdropPath && (
          <div className="absolute inset-0 h-64 w-full overflow-hidden md:h-80">
            <img src={movie.backdropPath} alt="" className="h-full w-full object-cover opacity-20" />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/80 to-transparent" />
          </div>
        )}
        <div className="relative flex flex-col gap-6 p-6 md:flex-row md:p-10">
          <div className="shrink-0 mx-auto md:mx-0">
            <img src={movie.posterPath || ''} alt={movie.title} className="w-48 rounded-xl shadow-2xl shadow-black/50 md:w-56" />
          </div>
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-white">{movie.title}</h1>
            {movie.tagline && <p className="mt-1 text-lg italic text-slate-400">{movie.tagline}</p>}
            <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-slate-300">
              <span className="flex items-center gap-1"><Calendar className="h-4 w-4" /> {movie.releaseDate}</span>
              <span className="flex items-center gap-1"><Clock className="h-4 w-4" /> {movie.runtime} min</span>
              <span className="flex items-center gap-1"><Star className="h-4 w-4 text-amber-400" /> {movie.voteAverage.toFixed(1)}</span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {movie.genres.map(g => (
                <span key={g} className="rounded-full bg-slate-800 px-3 py-1 text-xs font-medium text-slate-300">{g}</span>
              ))}
            </div>
            <p className="mt-4 max-w-2xl text-slate-300 leading-relaxed">{movie.overview}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button onClick={markWatched} className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${watched ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-white hover:bg-slate-700'}`}>
                <Eye className="h-4 w-4" /> {watched ? 'Watched' : 'Mark Watched'}
              </button>
              <div className="relative">
                <button onClick={() => setShowListMenu(!showListMenu)} className="flex items-center gap-2 rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 transition">
                  <List className="h-4 w-4" /> Add to List
                </button>
                {showListMenu && (
                  <div className="absolute z-20 mt-2 w-56 rounded-lg border border-slate-700 bg-slate-900 shadow-xl">
                    {lists.length === 0 ? (
                      <div className="p-3 text-xs text-slate-400">No lists yet. <Link href="/lists/new" className="text-rose-400">Create one</Link></div>
                    ) : (
                      lists.map(l => (
                        <button key={l.id} onClick={() => addToList(l.id)} className="block w-full px-4 py-2 text-left text-sm text-slate-300 hover:bg-slate-800 hover:text-white">
                          {l.title}
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <h2 className="mb-4 text-xl font-bold text-white flex items-center gap-2"><MessageSquare className="h-5 w-5 text-rose-500" /> Reviews</h2>
          {user && (
            <div className="mb-6 rounded-xl border border-slate-800 bg-slate-900 p-4">
              <p className="mb-2 text-sm font-medium text-slate-300">Your review</p>
              <StarRating value={myReview.rating} onChange={(v) => setMyReview({ ...myReview, rating: v })} />
              <textarea
                value={myReview.text}
                onChange={(e) => setMyReview({ ...myReview, text: e.target.value })}
                placeholder="Write your thoughts..."
                className="mt-3 w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-rose-500/50"
                rows={3}
              />
              <div className="mt-2 flex items-center gap-2">
                <input id="spoil" type="checkbox" checked={myReview.containsSpoilers} onChange={(e) => setMyReview({ ...myReview, containsSpoilers: e.target.checked })} className="rounded border-slate-700 bg-slate-950" />
                <label htmlFor="spoil" className="text-xs text-slate-400">Contains spoilers</label>
              </div>
              <button onClick={submitReview} className="mt-3 rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-500 transition">Post Review</button>
            </div>
          )}
          <div className="space-y-4">
            {reviews.map(r => (
              <div key={r.id} className="rounded-xl border border-slate-800 bg-slate-900 p-4">
                <div className="flex items-center gap-3">
                  <img src={r.user?.avatar} alt="" className="h-8 w-8 rounded-full" />
                  <div>
                    <p className="text-sm font-semibold text-white">{r.user?.displayName || r.user?.username}</p>
                    <StarRating value={r.rating} readOnly size={14} />
                  </div>
                </div>
                {r.containsSpoilers && <p className="mt-2 text-xs font-bold text-rose-400">Spoilers</p>}
                <p className="mt-2 text-sm text-slate-300">{r.text}</p>
              </div>
            ))}
            {reviews.length === 0 && <p className="text-slate-400">No reviews yet. Be the first!</p>}
          </div>
        </div>

        <div>
          <h2 className="mb-4 text-xl font-bold text-white">Similar Movies</h2>
          <div className="space-y-3">
            {similar.map(m => <MovieCard key={m.id} movie={m} />)}
          </div>
        </div>
      </div>
    </div>
  );
}
