import type { Metadata } from 'next';
import Link from 'next/link';
import { Gamepad2 } from 'lucide-react';
import { requireAdminPage } from '@/lib/adminSession';
import AdminNav from '@/components/admin/AdminNav';

export const metadata: Metadata = {
  title: 'Admin | Nas Tech',
  robots: { index: false, follow: false },
};

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdminPage();

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 space-y-3 sm:space-y-0 sm:flex sm:items-center sm:gap-6">
          <Link href="/admin" className="flex items-center gap-2.5 shrink-0">
            <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center">
              <Gamepad2 className="w-4 h-4" />
            </span>
            <span className="font-extrabold text-slate-950">
              NAS TECH <span className="text-slate-400 font-semibold">admin</span>
            </span>
          </Link>
          <div className="flex-1 min-w-0">
            <AdminNav />
          </div>
        </div>
      </header>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">{children}</div>
    </div>
  );
}
