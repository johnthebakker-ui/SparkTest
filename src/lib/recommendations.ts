import { db, Movie, Review, WatchEntry, ListItem, getMovieById } from './db';

interface ScoreMap {
  [movieId: number]: number;
}

function genreOverlap(genresA: string[], genresB: string[]) {
  if (!genresA.length || !genresB.length) return 0;
  const setA = new Set(genresA);
  return genresB.filter((g) => setA.has(g)).length / Math.max(genresA.length, genresB.length);
}

export function getRecommendationsForUser(userId: string, limit = 20): Movie[] {
  const watched = db.data.watchEntries.filter((w) => w.userId === userId);
  const reviewed = db.data.reviews.filter((r) => r.userId === userId);
  const listItems = db.data.listItems.filter((li) => {
    const list = db.data.lists.find((l) => l.id === li.listId);
    return list && (list.userId === userId || list.collaborative);
  });

  const userMovieIds = new Set<number>([
    ...watched.map((w) => w.movieId),
    ...reviewed.map((r) => r.movieId),
    ...listItems.map((li) => li.movieId),
  ]);

  if (userMovieIds.size === 0) {
    // Default to popular by vote average
    return db.data.movies
      .filter((m) => m.voteAverage > 0)
      .sort((a, b) => b.voteAverage - a.voteAverage)
      .slice(0, limit);
  }

  // Build user taste profile
  const taste = {
    genres: {} as Record<string, number>,
    directors: {} as Record<string, number>,
    cast: {} as Record<string, number>,
    decades: {} as Record<string, number>,
  };

  const addTaste = (movie: Movie, weight: number) => {
    movie.genres.forEach((g) => (taste.genres[g] = (taste.genres[g] || 0) + weight));
    if (movie.director) taste.directors[movie.director] = (taste.directors[movie.director] || 0) + weight;
    movie.cast.forEach((c) => (taste.cast[c] = (taste.cast[c] || 0) + weight * 0.5));
    if (movie.releaseDate) {
      const decade = movie.releaseDate.slice(0, 3) + '0';
      taste.decades[decade] = (taste.decades[decade] || 0) + weight;
    }
  };

  watched.forEach((w) => {
    const m = getMovieById(w.movieId);
    if (m) addTaste(m, w.rewatch ? 2 : 1);
  });

  reviewed.forEach((r) => {
    const m = getMovieById(r.movieId);
    if (m) addTaste(m, r.rating ? r.rating / 2 : 1);
  });

  listItems.forEach((li) => {
    const m = getMovieById(li.movieId);
    if (m) addTaste(m, 0.8);
  });

  // Normalize weights
  const maxGenre = Math.max(...Object.values(taste.genres), 1);
  Object.keys(taste.genres).forEach((k) => (taste.genres[k] /= maxGenre));

  const scores: ScoreMap = {};

  db.data.movies.forEach((m) => {
    if (userMovieIds.has(m.id)) return; // Don't recommend already watched
    let score = 0;

    // Genre similarity
    const genreScore =
      m.genres.reduce((sum, g) => sum + (taste.genres[g] || 0), 0) / Math.max(m.genres.length, 1);
    score += genreScore * 10;

    // Director match
    if (m.director && taste.directors[m.director]) {
      score += taste.directors[m.director] * 5;
    }

    // Cast match
    const castScore = m.cast.reduce((sum, c) => sum + (taste.cast[c] || 0), 0) / Math.max(m.cast.length, 1);
    score += castScore * 3;

    // Decade match
    if (m.releaseDate) {
      const decade = m.releaseDate.slice(0, 3) + '0';
      if (taste.decades[decade]) score += taste.decades[decade] * 2;
    }

    // Popularity / quality boost
    score += (m.voteAverage / 10) * 2;
    score += Math.min(m.popularity / 100, 1);

    scores[m.id] = score;
  });

  const sorted = Object.entries(scores)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([id]) => getMovieById(Number(id))!)
    .filter(Boolean);

  return sorted;
}

export function getSimilarMovies(movieId: number, limit = 10): Movie[] {
  const source = getMovieById(movieId);
  if (!source) return [];

  const scores: ScoreMap = {};
  db.data.movies.forEach((m) => {
    if (m.id === movieId) return;
    let score = genreOverlap(source.genres, m.genres) * 10;
    if (source.director && m.director === source.director) score += 5;
    const castOverlap = source.cast.filter((c) => m.cast.includes(c)).length;
    score += castOverlap * 2;
    score += (m.voteAverage / 10) * 2;
    scores[m.id] = score;
  });

  return Object.entries(scores)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([id]) => getMovieById(Number(id))!)
    .filter(Boolean);
}
