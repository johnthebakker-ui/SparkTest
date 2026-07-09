'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/components/AuthProvider';
import { List, Plus, Eye, Heart } from 'lucide-react';

export default function ListsPage() {
  const { user } = useAuth();
  const [lists, setLists] = useState<any[]>([]);
  const [tab, setTab] = useState<'popular' | 'mine'>('popular');

  useEffect(() => {
    const url = tab === 'mine' && user ? '/api/lists?mine=true' : '/api/lists';
    fetch(url).then(r => r.json()).then(d => setLists(d.lists || []));
  }, [tab, user]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2"><List className="h-6 w-6 text-rose-500" /> Lists</h1>
        {user && (
          <Link href="/lists/new" className="flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-500 transition">
            <Plus className="h-4 w-4" /> New List
          </Link>
        )}
      </div>
      <div className="flex gap-2 mb-6 border-b border-slate-800 pb-1">
        <button onClick={() => setTab('popular')} className={`px-4 py-2 text-sm font-medium ${tab === 'popular' ? 'border-b-2 border-rose-500 text-white' : 'text-slate-400 hover:text-slate-200'}`}>Popular</button>
        {user && <button onClick={() => setTab('mine')} className={`px-4 py-2 text-sm font-medium ${tab === 'mine' ? 'border-b-2 border-rose-500 text-white' : 'text-slate-400 hover:text-slate-200'}`}>My Lists</button>}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {lists.map(l => (
          <Link key={l.id} href={`/lists/${l.id}`} className="group rounded-xl border border-slate-800 bg-slate-900 p-5 hover:border-slate-600 transition">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold text-white group-hover:text-rose-400 transition">{l.title}</h3>
                <p className="mt-1 text-xs text-slate-400 line-clamp-2">{l.description}</p>
              </div>
              <span className="text-xs font-bold text-slate-500">{l.itemCount}</span>
            </div>
            <div className="mt-3 flex items-center gap-3 text-xs text-slate-400">
              <span className="flex items-center gap-1"><Eye className="h-3 w-3" /> {l.isPublic ? 'Public' : 'Private'}</span>
              <span className="flex items-center gap-1"><Heart className="h-3 w-3" /> by {l.user?.displayName || l.user?.username}</span>
            </div>
            <div className="mt-2 flex gap-2">
              {l.tags.map((t: string) => <span key={t} className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] text-slate-300">{t}</span>)}
            </div>
          </Link>
        ))}
        {lists.length === 0 && <p className="col-span-full text-slate-400">No lists found.</p>}
      </div>
    </div>
  );
}
