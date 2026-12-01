import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { getGame } from '@/lib/catalog/store';
import GameForm from '@/components/admin/GameForm';

export default async function EditGamePage({ params }: { params: { id: string } }) {
  const game = await getGame(params.id);
  if (!game) notFound();

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <Link href="/admin/games" className="inline-flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-slate-900">
          <ArrowLeft className="w-4 h-4" /> Games
        </Link>
        <h1 className="text-2xl font-extrabold text-slate-950 mt-2">Edit game</h1>
      </div>
      <GameForm game={game} />
    </div>
  );
}
