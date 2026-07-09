# CineTrack

A full-stack, advanced movie tracking, review, and discovery platform built with Next.js 14 App Router, TypeScript, Tailwind CSS, and a custom JSON database (LowDB). Features real-time TMDB integration, intelligent content-based recommendations, rich list management, detailed profile tracking, and JWT cookie-based authentication.

## Features

### Real Movie Data
- **TMDB Integration**: Pulls live data from The Movie Database API (poster, backdrop, cast, crew, genres, ratings, runtime).
- **Demo Fallback**: If no TMDB API key is provided, the app pre-seeds with 8 high-quality classic movies so everything works immediately out of the box.

### Authentication & Accounts
- Secure **JWT cookie-based auth** with `bcryptjs` password hashing and `jose` token signing.
- **HttpOnly, SameSite, secure** session cookies with 30-day expiration.
- Registration and login with professional error handling (duplicate checks, password hashing).
- User profiles with avatars, display names, bios, and follow/unfollow relationships.

### Recommendations Engine
- **Content-based recommendation engine** analyzes your:
  - Watch history (weighted by rewatches)
  - Review ratings (weighted by score)
  - List additions
- Calculates genre overlap, director preference, cast overlap, and decade preference to surface personalized movie recommendations.
- **Similar Movies** on every movie detail page.

### Rich Lists
- Create unlimited lists with **titles, descriptions, public/private visibility, ranked/unranked modes, and tags**.
- Add movies to any list directly from the movie detail page.
- **Drag-less reordering** with Up/Down arrows in ranked lists.
- Edit list metadata inline.
- Remove items individually.
- Activity logging for list creation and additions.

### Profile & Tracking (Trakt-style)
- Public profile pages at `/u/:username`.
- **Stats dashboard**: total watches, time spent (hours), average rating, total reviews.
- **Activity charts**: monthly activity bar chart (watches + reviews).
- **Genre breakdown**: pie chart of top genres.
- **Recent watches**, **all reviews**, and **all lists** tabbed views.
- Followers / Following counts and one-click follow/unfollow.

### Reviews & Watch History
- Rate movies with a 5-star system (full and half stars).
- Write text reviews with optional spoiler tags.
- One-click "Mark Watched" with activity logging.
- Watch history tracking with rewatch support and source metadata (ready for expansion).

### UI / UX
- Dark-first sleek interface inspired by Trakt and Letterboxd.
- Fully responsive layout (mobile, tablet, desktop).
- Hover effects, skeleton loading states, and polished gradients.
- Icon-driven navigation using `lucide-react`.
- Accessible forms and navigation.

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4 + custom dark theme
- **Charts**: Recharts
- **Animation**: Framer Motion
- **Database**: LowDB (pure JS, JSON file, zero external binaries — perfect for sandbox/demo environments)
- **Auth**: bcryptjs + jose (JWT) + cookie-based sessions
- **External API**: TMDB (The Movie Database)

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Set your environment variables in `.env.local`:
```bash
JWT_SECRET=your-super-secret-key-change-this
TMDB_API_KEY=your-tmdb-api-key  # optional — app works without it via demo data
```

Get a free TMDB API key at [https://www.themoviedb.org/settings/api](https://www.themoviedb.org/settings/api).

3. Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and sign up to start tracking.

## Project Structure

```
src/
  app/            — Next.js App Router pages + API routes
  components/     — React client components (AuthProvider, MovieCard, Navbar, StarRating)
  lib/
    db.ts         — LowDB schema, types, and helpers
    auth.ts       — JWT + cookie session utilities
    tmdb.ts       — TMDB fetcher + demo movie dataset
    recommendations.ts — Content-based recommendation engine
```

## Notes

- The database is stored at `data/db.json` and persists across restarts.
- If you want to reset the database, simply delete `data/db.json` and restart the server.
- For production, swap LowDB for PostgreSQL/Prisma or MongoDB by replacing the `db.ts` adapter.
