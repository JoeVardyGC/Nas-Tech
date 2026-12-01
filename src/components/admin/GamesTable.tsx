'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Pencil, Search } from 'lucide-react';
import { InstallableGame, generatedGameCover } from '@/data/servicesData';
import { GAME_PLATFORM_CATEGORIES } from '@/lib/catalog/validate';
import { ghs } from '@/lib/format';

export default function GamesTable({ games }: { games: InstallableGame[] }) {
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState<string>('all');

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return games.filter(
      (g) =>
        (group === 'all' || g.platformCategory === group) &&
        (!q || g.title.toLowerCase().includes(q) || g.category.toLowerCase().includes(q))
    );
  }, [games, query, group]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search games…"
            aria-label="Search games"
            className="w-full h-10 pl-9 pr-3 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
        <div className="flex gap-1.5 overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
          {['all', ...GAME_PLATFORM_CATEGORIES].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setGroup(c)}
              className={`shrink-0 h-10 px-3 rounded-xl text-xs font-bold border ${
                group === c ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'
              }`}
            >
              {c === 'all' ? 'All' : c}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
        {visible.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-slate-500">No games match.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {visible.map((g) => (
              <li key={g.id}>
                <Link href={`/admin/games/${g.id}`} className="flex items-center gap-3 px-3 sm:px-5 py-3 hover:bg-slate-50">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={g.coverImage || generatedGameCover(g)}
                    alt=""
                    className="w-16 h-10 rounded-lg object-cover bg-slate-100 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">{g.title}</p>
                    <p className="text-xs text-slate-500 truncate">
                      {g.platformCategory} · {g.platforms.join(', ')} · {g.sizeGB} GB
                    </p>
                  </div>
                  <span className="text-sm font-extrabold text-slate-900 tabular-nums shrink-0">{ghs(g.installPriceGHS)}</span>
                  <Pencil className="w-4 h-4 text-slate-400 shrink-0" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
      <p className="text-xs text-slate-500">Showing {visible.length} of {games.length}.</p>
    </div>
  );
}
