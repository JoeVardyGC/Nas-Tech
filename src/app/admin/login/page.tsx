import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { Gamepad2, KeyRound } from 'lucide-react';
import { isAdminConfigured } from '@/lib/auth';
import { isAdmin } from '@/lib/adminSession';
import LoginForm from '@/components/admin/LoginForm';

export const metadata: Metadata = {
  title: 'Admin sign in | Nas Tech',
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage({ searchParams }: { searchParams: { next?: string } }) {
  if (await isAdmin()) redirect('/admin');
  const configured = isAdminConfigured();

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-3 mb-8 justify-center">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-lg shadow-blue-600/25">
            <Gamepad2 className="w-5 h-5" />
          </div>
          <div>
            <p className="font-extrabold text-lg text-slate-950 leading-none">NAS TECH</p>
            <p className="text-[11px] font-semibold text-slate-500 tracking-wider uppercase mt-1">Shop admin</p>
          </div>
        </div>

        <div className="rounded-3xl bg-white border border-slate-200 shadow-sm p-6 sm:p-7">
          <h1 className="text-lg font-extrabold text-slate-950">Sign in</h1>
          <p className="text-sm text-slate-500 mt-1 mb-5">Manage products, games, prices and stock.</p>

          {configured ? (
            <LoginForm next={searchParams.next} />
          ) : (
            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-900 space-y-2">
              <p className="font-bold flex items-center gap-2">
                <KeyRound className="w-4 h-4" /> Admin isn&apos;t set up yet
              </p>
              <p>
                Add <code className="font-mono text-xs bg-white/70 px-1 rounded">ADMIN_PASSWORD</code> and{' '}
                <code className="font-mono text-xs bg-white/70 px-1 rounded">ADMIN_SESSION_SECRET</code> (32+
                characters) to <code className="font-mono text-xs bg-white/70 px-1 rounded">.env.local</code>, then
                restart the server.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
