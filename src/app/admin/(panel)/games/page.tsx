import Link from 'next/link';
import { Plus } from 'lucide-react';
import { getGames } from '@/lib/catalog/store';
import GamesTable from '@/components/admin/GamesTable';

export default async function AdminGamesPage() {
  const games = await getGames();
  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-950">Games</h1>
          <p className="text-sm text-slate-500 mt-1">Titles you install in the shop.</p>
        </div>
        <Link
          href="/admin/games/new"
          className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shrink-0"
        >
          <Plus className="w-4 h-4" /> New game
        </Link>
      </div>
      <GamesTable games={games} />
    </div>
  );
}
