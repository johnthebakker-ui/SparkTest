'use client';

import Link from 'next/link';
import { useAuth } from './AuthProvider';
import { Search, Film, List, User, LogOut, Menu, X, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function Navbar() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState('');
  const router = useRouter();

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) router.push(`/search?q=${encodeURIComponent(search.trim())}`);
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-slate-800 bg-slate-950/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2 text-xl font-bold tracking-tight text-white">
          <Film className="h-6 w-6 text-rose-500" />
          CineTrack
        </Link>

        <form onSubmit={onSearch} className="hidden md:flex items-center relative w-96">
          <Search className="absolute left-3 h-4 w-4 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search movies..."
            className="w-full rounded-full bg-slate-900 border border-slate-800 pl-9 pr-4 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-rose-500/50"
          />
        </form>

        <div className="hidden md:flex items-center gap-6">
          <Link href="/discover" className="flex items-center gap-1 text-sm font-medium text-slate-300 hover:text-white transition">
            <Sparkles className="h-4 w-4" /> Discover
          </Link>
          <Link href="/lists" className="flex items-center gap-1 text-sm font-medium text-slate-300 hover:text-white transition">
            <List className="h-4 w-4" /> Lists
          </Link>
          {user ? (
            <div className="flex items-center gap-4">
              <Link href={`/u/${user.username}`} className="flex items-center gap-2 text-sm font-medium text-slate-300 hover:text-white transition">
                <img src={user.avatar} alt="" className="h-7 w-7 rounded-full border border-slate-700" />
                <span className="hidden lg:inline">{user.displayName}</span>
              </Link>
              <button onClick={logout} className="text-slate-400 hover:text-rose-400 transition">
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link href="/login" className="text-sm font-medium text-slate-300 hover:text-white transition">Log in</Link>
              <Link href="/register" className="rounded-full bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-500 transition">Sign up</Link>
            </div>
          )}
        </div>

        <button className="md:hidden text-white" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-slate-800 bg-slate-950 px-4 py-4 space-y-3">
          <form onSubmit={onSearch} className="flex items-center relative">
            <Search className="absolute left-3 h-4 w-4 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search movies..."
              className="w-full rounded-full bg-slate-900 border border-slate-800 pl-9 pr-4 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-rose-500/50"
            />
          </form>
          <Link href="/discover" onClick={() => setMenuOpen(false)} className="block text-slate-300 hover:text-white">Discover</Link>
          <Link href="/lists" onClick={() => setMenuOpen(false)} className="block text-slate-300 hover:text-white">Lists</Link>
          {user ? (
            <>
              <Link href={`/u/${user.username}`} onClick={() => setMenuOpen(false)} className="block text-slate-300 hover:text-white">Profile</Link>
              <button onClick={() => { setMenuOpen(false); logout(); }} className="block text-rose-400">Log out</button>
            </>
          ) : (
            <>
              <Link href="/login" onClick={() => setMenuOpen(false)} className="block text-slate-300 hover:text-white">Log in</Link>
              <Link href="/register" onClick={() => setMenuOpen(false)} className="block text-rose-400">Sign up</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
