import { JSONFilePreset } from 'lowdb/node';
import { join } from 'path';

export interface User {
  id: string;
  username: string;
  displayName: string;
  email: string;
  passwordHash: string;
  bio: string;
  avatar: string;
  createdAt: string;
  updatedAt: string;
  theme: 'dark' | 'light';
}

export interface Movie {
  id: number; // TMDB id
  title: string;
  originalTitle: string;
  overview: string;
  posterPath: string | null;
  backdropPath: string | null;
  releaseDate: string;
  runtime: number;
  genres: string[];
  tagline: string;
  voteAverage: number;
  voteCount: number;
  director: string;
  cast: string[];
  popularity: number;
  updatedAt: string;
}

export interface Review {
  id: string;
  userId: string;
  movieId: number;
  rating: number; // 0.5 - 5 in 0.5 steps, or 0-10? Let's do 0.5-5 with 0.5 steps
  text: string;
  containsSpoilers: boolean;
  likes: string[]; // userIds
  createdAt: string;
  updatedAt: string;
}

export interface WatchEntry {
  id: string;
  userId: string;
  movieId: number;
  watchedAt: string;
  rewatch: boolean;
  rating: number | null;
  source: string | null; // e.g., 'Netflix', 'Cinema'
}

export interface List {
  id: string;
  userId: string;
  title: string;
  description: string;
  isPublic: boolean;
  isRanked: boolean;
  collaborative: boolean;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ListItem {
  id: string;
  listId: string;
  movieId: number;
  order: number;
  note: string;
  addedBy: string;
  addedAt: string;
}

export interface Follow {
  id: string;
  followerId: string;
  followingId: string;
  createdAt: string;
}

export interface Activity {
  id: string;
  userId: string;
  type: 'watch' | 'review' | 'list' | 'follow' | 'list_add';
  targetId: string;
  movieId?: number;
  listId?: string;
  meta: Record<string, any>;
  createdAt: string;
}

export interface DataSchema {
  users: User[];
  movies: Movie[];
  reviews: Review[];
  watchEntries: WatchEntry[];
  lists: List[];
  listItems: ListItem[];
  follows: Follow[];
  activities: Activity[];
}

const defaultData: DataSchema = {
  users: [],
  movies: [],
  reviews: [],
  watchEntries: [],
  lists: [],
  listItems: [],
  follows: [],
  activities: [],
};

const dbPath = join(process.cwd(), 'data', 'db.json');

export const db = await JSONFilePreset<DataSchema>(dbPath, defaultData);

export async function initDb() {
  await db.read();
  // Ensure arrays exist
  if (!db.data) db.data = defaultData;
  if (!db.data.users) db.data.users = [];
  if (!db.data.movies) db.data.movies = [];
  if (!db.data.reviews) db.data.reviews = [];
  if (!db.data.watchEntries) db.data.watchEntries = [];
  if (!db.data.lists) db.data.lists = [];
  if (!db.data.listItems) db.data.listItems = [];
  if (!db.data.follows) db.data.follows = [];
  if (!db.data.activities) db.data.activities = [];
  await db.write();
}

export function getUserById(id: string) {
  return db.data.users.find((u) => u.id === id);
}

export function getUserByEmail(email: string) {
  return db.data.users.find((u) => u.email === email);
}

export function getUserByUsername(username: string) {
  return db.data.users.find((u) => u.username === username);
}

export function getMovieById(id: number) {
  return db.data.movies.find((m) => m.id === id);
}

export function upsertMovie(movie: Movie) {
  const idx = db.data.movies.findIndex((m) => m.id === movie.id);
  if (idx >= 0) db.data.movies[idx] = movie;
  else db.data.movies.push(movie);
}

export function getReviewsForMovie(movieId: number) {
  return db.data.reviews
    .filter((r) => r.movieId === movieId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function getReviewsByUser(userId: string) {
  return db.data.reviews
    .filter((r) => r.userId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function getWatchHistory(userId: string) {
  return db.data.watchEntries
    .filter((w) => w.userId === userId)
    .sort((a, b) => new Date(b.watchedAt).getTime() - new Date(a.watchedAt).getTime());
}

export function getListsByUser(userId: string) {
  return db.data.lists
    .filter((l) => l.userId === userId || (l.collaborative && db.data.listItems.some((i) => i.listId === l.id && i.addedBy === userId)))
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
}

export function getListItems(listId: string) {
  return db.data.listItems
    .filter((li) => li.listId === listId)
    .sort((a, b) => a.order - b.order);
}

export function getFollowers(userId: string) {
  return db.data.follows.filter((f) => f.followingId === userId);
}

export function getFollowing(userId: string) {
  return db.data.follows.filter((f) => f.followerId === userId);
}

export function getActivity(userIds: string[], limit = 50) {
  return db.data.activities
    .filter((a) => userIds.includes(a.userId))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, limit);
}
