'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import MovieCard from '@/components/MovieCard';
import { List, ArrowUp, ArrowDown, Trash2, Edit, Check, X, Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function ListDetailPage() {
  const { id } = useParams() as { id: string };
  const { user } = useAuth();
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');

  useEffect(() => {
    fetch(`/api/lists/${id}`).then(r => r.json()).then(d => {
      if (d.error) { router.push('/lists'); return; }
      setData(d); setLoading(false);
      setEditTitle(d.list.title); setEditDesc(d.list.description);
    });
  }, [id, router]);

  const moveItem = async (itemId: string, direction: 'up' | 'down') => {
    if (!data) return;
    const items = [...data.items].sort((a, b) => a.order - b.order);
    const idx = items.findIndex(i => i.id === itemId);
    if (idx < 0) return;
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= items.length) return;
    const temp = items[idx].order;
    items[idx].order = items[swapIdx].order;
    items[swapIdx].order = temp;

    await fetch(`/api/lists/${id}/items`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ itemId: items[idx].id, order: items[idx].order }),
    });
    await fetch(`/api/lists/${id}/items`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ itemId: items[swapIdx].id, order: items[swapIdx].order }),
    });

    setData({ ...data, items: items.sort((a, b) => a.order - b.order) });
  };

  const removeItem = async (itemId: string) => {
    await fetch(`/api/lists/${id}/items`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ itemId }),
    });
    setData({ ...data, items: data.items.filter((i: any) => i.id !== itemId) });
  };

  const saveEdit = async () => {
    await fetch(`/api/lists/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: editTitle, description: editDesc }),
    });
    setData({ ...data, list: { ...data.list, title: editTitle, description: editDesc } });
    setEditing(false);
  };

  if (loading) return <div className="flex items-center justify-center py-32"><Loader2 className="h-10 w-10 animate-spin text-rose-500" /></div>;
  if (!data) return null;

  const isOwner = user?.id === data.list.userId;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 rounded-xl border border-slate-800 bg-slate-900 p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            {editing ? (
              <div className="space-y-3">
                <input value={editTitle} onChange={e => setEditTitle(e.target.value)} className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-2 text-xl font-bold text-white" />
                <textarea value={editDesc} onChange={e => setEditDesc(e.target.value)} rows={2} className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-2 text-sm text-white" />
                <div className="flex gap-2">
                  <button onClick={saveEdit} className="flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white"><Check className="h-3 w-3" /> Save</button>
                  <button onClick={() => setEditing(false)} className="flex items-center gap-1 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white"><X className="h-3 w-3" /> Cancel</button>
                </div>
              </div>
            ) : (
              <>
                <h1 className="text-2xl font-bold text-white flex items-center gap-2"><List className="h-6 w-6 text-rose-500" /> {data.list.title}</h1>
                <p className="mt-1 text-slate-400">{data.list.description}</p>
              </>
            )}
            <div className="mt-2 flex items-center gap-3 text-xs text-slate-500">
              <span>by {data.list.owner?.displayName || data.list.owner?.username}</span>
              <span>{data.items.length} items</span>
              {data.list.isRanked && <span className="rounded bg-amber-500/10 px-2 py-0.5 text-amber-400">Ranked</span>}
            </div>
          </div>
          {isOwner && !editing && (
            <button onClick={() => setEditing(true)} className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700 transition">
              <Edit className="h-3 w-3 inline mr-1" /> Edit
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {data.items.map((item: any, idx: number) => (
          <div key={item.id} className="relative group">
            {data.list.isRanked && (
              <div className="absolute -top-2 -left-2 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 border border-slate-700 text-xs font-bold text-white shadow">
                {idx + 1}
              </div>
            )}
            {item.movie && <MovieCard movie={item.movie} />}
            {isOwner && (
              <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition">
                {data.list.isRanked && (
                  <>
                    <button onClick={() => moveItem(item.id, 'up')} disabled={idx === 0} className="rounded bg-slate-950/80 p-1 text-white hover:bg-rose-600 disabled:opacity-30"><ArrowUp className="h-3 w-3" /></button>
                    <button onClick={() => moveItem(item.id, 'down')} disabled={idx === data.items.length - 1} className="rounded bg-slate-950/80 p-1 text-white hover:bg-rose-600 disabled:opacity-30"><ArrowDown className="h-3 w-3" /></button>
                  </>
                )}
                <button onClick={() => removeItem(item.id)} className="rounded bg-slate-950/80 p-1 text-white hover:bg-rose-600"><Trash2 className="h-3 w-3" /></button>
              </div>
            )}
          </div>
        ))}
        {data.items.length === 0 && <p className="col-span-full text-slate-400">This list is empty. Add movies from a movie page.</p>}
      </div>
    </div>
  );
}
