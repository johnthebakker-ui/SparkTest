import { Movie } from './db';

const TMDB_KEY = process.env.TMDB_API_KEY || '';
const BASE = 'https://api.themoviedb.org/3';
const IMAGE_BASE = 'https://image.tmdb.org/t/p';

function toMovie(raw: any): Movie {
  const director = raw.credits?.crew?.find((c: any) => c.job === 'Director')?.name || '';
  const cast = (raw.credits?.cast?.slice(0, 5) || []).map((c: any) => c.name);
  return {
    id: raw.id,
    title: raw.title || raw.name || 'Untitled',
    originalTitle: raw.original_title || raw.title || '',
    overview: raw.overview || '',
    posterPath: raw.poster_path ? `${IMAGE_BASE}/w500${raw.poster_path}` : null,
    backdropPath: raw.backdrop_path ? `${IMAGE_BASE}/original${raw.backdrop_path}` : null,
    releaseDate: raw.release_date || raw.first_air_date || '',
    runtime: raw.runtime || raw.episode_run_time?.[0] || 0,
    genres: (raw.genres || []).map((g: any) => g.name),
    tagline: raw.tagline || '',
    voteAverage: raw.vote_average || 0,
    voteCount: raw.vote_count || 0,
    director,
    cast,
    popularity: raw.popularity || 0,
    updatedAt: new Date().toISOString(),
  };
}

export async function tmdbFetch(path: string, params?: Record<string, string>) {
  if (!TMDB_KEY) return null;
  const qs = new URLSearchParams({ api_key: TMDB_KEY, language: 'en-US', ...params }).toString();
  const res = await fetch(`${BASE}${path}?${qs}`, { next: { revalidate: 3600 } });
  if (!res.ok) return null;
  return res.json();
}

export async function getPopularMovies(page = 1): Promise<Movie[]> {
  const data = await tmdbFetch('/movie/popular', { page: String(page) });
  if (!data) return getDemoMovies();
  return Promise.all(
    data.results.map(async (r: any) => {
      const detail = await tmdbFetch(`/movie/${r.id}`, { append_to_response: 'credits' });
      return detail ? toMovie(detail) : toMovie(r);
    })
  );
}

export async function searchMovies(query: string, page = 1): Promise<Movie[]> {
  const data = await tmdbFetch('/search/movie', { query, page: String(page) });
  if (!data) return getDemoMovies().filter((m) => m.title.toLowerCase().includes(query.toLowerCase()));
  return Promise.all(
    data.results.map(async (r: any) => {
      const detail = await tmdbFetch(`/movie/${r.id}`, { append_to_response: 'credits' });
      return detail ? toMovie(detail) : toMovie(r);
    })
  );
}

export async function getMovieDetail(id: number): Promise<Movie | null> {
  const data = await tmdbFetch(`/movie/${id}`, { append_to_response: 'credits' });
  if (!data) return getDemoMovies().find((m) => m.id === id) || null;
  return toMovie(data);
}

export async function getTrending(): Promise<Movie[]> {
  const data = await tmdbFetch('/trending/movie/week');
  if (!data) return getDemoMovies();
  return data.results.map((r: any) => toMovie(r));
}

export function getDemoMovies(): Movie[] {
  return [
    {
      id: 238,
      title: 'The Godfather',
      originalTitle: 'The Godfather',
      overview: 'Spanning the years 1945 to 1955, a chronicle of the fictional Italian-American Corleone crime family.',
      posterPath: 'https://image.tmdb.org/t/p/w500/3bhkrj58Vtu7enYsRolD1fZdja1.jpg',
      backdropPath: 'https://image.tmdb.org/t/p/original/tmU7GeKVybMWFButWEGl2M4GeiP.jpg',
      releaseDate: '1972-03-14',
      runtime: 175,
      genres: ['Drama', 'Crime'],
      tagline: 'An offer you can\'t refuse.',
      voteAverage: 8.7,
      voteCount: 18700,
      director: 'Francis Ford Coppola',
      cast: ['Marlon Brando', 'Al Pacino', 'James Caan'],
      popularity: 95,
      updatedAt: new Date().toISOString(),
    },
    {
      id: 155,
      title: 'The Dark Knight',
      originalTitle: 'The Dark Knight',
      overview: 'Batman raises the stakes in his war on crime.',
      posterPath: 'https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg',
      backdropPath: 'https://image.tmdb.org/t/p/original/nMKdUUepR0i5zn0y1T4CsSB5ye.jpg',
      releaseDate: '2008-07-16',
      runtime: 152,
      genres: ['Drama', 'Action', 'Crime'],
      tagline: 'Why So Serious?',
      voteAverage: 8.5,
      voteCount: 31000,
      director: 'Christopher Nolan',
      cast: ['Christian Bale', 'Heath Ledger', 'Aaron Eckhart'],
      popularity: 98,
      updatedAt: new Date().toISOString(),
    },
    {
      id: 13,
      title: 'Forrest Gump',
      originalTitle: 'Forrest Gump',
      overview: 'A man with a low IQ has accomplished great things in his life.',
      posterPath: 'https://image.tmdb.org/t/p/w500/arw2vcBveWOVZr6pxd9XTd1TdQa.jpg',
      backdropPath: 'https://image.tmdb.org/t/p/original/3h1JZGDhI2lSKy6oT9uLGH68IV.jpg',
      releaseDate: '1994-06-23',
      runtime: 142,
      genres: ['Comedy', 'Drama', 'Romance'],
      tagline: 'Life is like a box of chocolates...',
      voteAverage: 8.5,
      voteCount: 25000,
      director: 'Robert Zemeckis',
      cast: ['Tom Hanks', 'Robin Wright', 'Gary Sinise'],
      popularity: 90,
      updatedAt: new Date().toISOString(),
    },
    {
      id: 550,
      title: 'Fight Club',
      originalTitle: 'Fight Club',
      overview: 'A ticking-time-bomb insomniac and a slippery soap salesman channel primal male aggression.',
      posterPath: 'https://image.tmdb.org/t/p/w500/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg',
      backdropPath: 'https://image.tmdb.org/t/p/original/hZkgoQYus5vegHoetLkCJzb17zJ.jpg',
      releaseDate: '1999-10-15',
      runtime: 139,
      genres: ['Drama', 'Thriller'],
      tagline: 'Mischief. Mayhem. Soap.',
      voteAverage: 8.4,
      voteCount: 27000,
      director: 'David Fincher',
      cast: ['Edward Norton', 'Brad Pitt', 'Helena Bonham Carter'],
      popularity: 88,
      updatedAt: new Date().toISOString(),
    },
    {
      id: 27205,
      title: 'Inception',
      originalTitle: 'Inception',
      overview: 'Cobb, a skilled thief who commits corporate espionage by infiltrating the subconscious.',
      posterPath: 'https://image.tmdb.org/t/p/w500/9gk7adQjqm11qWwXgP3zS1O2X3.jpg',
      backdropPath: 'https://image.tmdb.org/t/p/original/s3TBrRGB1iav7gFOCNx3H31MoES.jpg',
      releaseDate: '2010-07-15',
      runtime: 148,
      genres: ['Action', 'Science Fiction', 'Adventure'],
      tagline: 'Your mind is the scene of the crime.',
      voteAverage: 8.4,
      voteCount: 34000,
      director: 'Christopher Nolan',
      cast: ['Leonardo DiCaprio', 'Joseph Gordon-Levitt', 'Elliot Page'],
      popularity: 96,
      updatedAt: new Date().toISOString(),
    },
    {
      id: 680,
      title: 'Pulp Fiction',
      originalTitle: 'Pulp Fiction',
      overview: 'A burger-loving hit man, his philosophical partner, a drug-addled gangster\'s moll and a washed-up boxer.',
      posterPath: 'https://image.tmdb.org/t/p/w500/d5iIlFn5s0ImszYzBPb8JPIfbXD.jpg',
      backdropPath: 'https://image.tmdb.org/t/p/original/9rZf5a3D0yG0Z3Z6v7X7y9g2K.jpg',
      releaseDate: '1994-09-10',
      runtime: 154,
      genres: ['Thriller', 'Crime'],
      tagline: 'Just because you are a character doesn\'t mean you have character.',
      voteAverage: 8.5,
      voteCount: 26000,
      director: 'Quentin Tarantino',
      cast: ['John Travolta', 'Samuel L. Jackson', 'Uma Thurman'],
      popularity: 92,
      updatedAt: new Date().toISOString(),
    },
    {
      id: 603,
      title: 'The Matrix',
      originalTitle: 'The Matrix',
      overview: 'Set in the 22nd century, The Matrix tells the story of a computer hacker who joins a group of underground insurgents.',
      posterPath: 'https://image.tmdb.org/t/p/w500/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg',
      backdropPath: 'https://image.tmdb.org/t/p/original/nHeb0s5RA0jtZMueZcJ5Q7.jpg',
      releaseDate: '1999-03-30',
      runtime: 136,
      genres: ['Action', 'Science Fiction'],
      tagline: 'The fight for the future begins.',
      voteAverage: 8.2,
      voteCount: 24000,
      director: 'Lana Wachowski',
      cast: ['Keanu Reeves', 'Laurence Fishburne', 'Carrie-Anne Moss'],
      popularity: 87,
      updatedAt: new Date().toISOString(),
    },
    {
      id: 429,
      title: 'The Good, the Bad and the Ugly',
      originalTitle: 'Il buono, il brutto, il cattivo',
      overview: 'While the Civil War rages on between the Union and the Confederacy, three men comb the American Southwest.',
      posterPath: 'https://image.tmdb.org/t/p/w500/bX2xnavhMYjWDoZp1WW6lIOpwx.jpg',
      backdropPath: 'https://image.tmdb.org/t/p/original/AdKA2F3z5w9DhkzXZ6A0f5h1X.jpg',
      releaseDate: '1966-12-23',
      runtime: 161,
      genres: ['Western'],
      tagline: 'For three men the Civil War wasn\'t hell. It was practice.',
      voteAverage: 8.5,
      voteCount: 8000,
      director: 'Sergio Leone',
      cast: ['Clint Eastwood', 'Lee Van Cleef', 'Eli Wallach'],
      popularity: 70,
      updatedAt: new Date().toISOString(),
    },
  ];
}
