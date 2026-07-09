'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import { Loader2, List } from 'lucide-react';

export default function NewListPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [isRanked, setIsRanked] = useState(false);
  const [tags, setTags] = useState('');
  const [loading, setLoading] = useState(false);

  if (!user) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-center text-slate-400">
        Please <a href="/login" className="text-rose-400">log in</a> to create a list.
      </div>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await fetch('/api/lists', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, description, isPublic, isRanked, tags: tags.split(',').map(t => t.trim()).filter(Boolean) }),
    });
    const data = await res.json();
    setLoading(false);
    if (res.ok) router.push(`/lists/${data.list.id}`);
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-white flex items-center gap-2"><List className="h-6 w-6 text-rose-500" /> Create a new list</h1>
      <form onSubmit={submit} className="space-y-4 rounded-xl border border-slate-800 bg-slate-900 p-6">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-300">Title</label>
          <input required value={title} onChange={e => setTitle(e.target.value)} className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-rose-500/50" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-300">Description</label>
          <textarea value={description} onChange={e => setDescription(e.target.value)} rows={3} className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-rose-500/50" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-300">Tags (comma separated)</label>
          <input value={tags} onChange={e => setTags(e.target.value)} placeholder="horror, 2024, favorites" className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-rose-500/50" />
        </div>
        <div className="flex items-center gap-6">
          <label className="flex items-center gap-2 text-sm text-slate-300">
            <input type="checkbox" checked={isPublic} onChange={e => setIsPublic(e.target.checked)} className="rounded border-slate-700 bg-slate-950" /> Public
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-300">
            <input type="checkbox" checked={isRanked} onChange={e => setIsRanked(e.target.checked)} className="rounded border-slate-700 bg-slate-950" /> Ranked
          </label>
        </div>
        <button type="submit" disabled={loading} className="flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-500 transition disabled:opacity-50">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Create List'}
        </button>
      </form>
    </div>
  );
}
