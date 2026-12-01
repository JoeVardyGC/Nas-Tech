'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Package, Gamepad2, ExternalLink, LogOut } from 'lucide-react';
import { logout } from '@/app/admin/actions';

const LINKS = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard, exact: true },
  { href: '/admin/products', label: 'Products', icon: Package },
  { href: '/admin/games', label: 'Games', icon: Gamepad2 },
];

export default function AdminNav() {
  const pathname = usePathname() ?? '';

  return (
    <nav aria-label="Admin" className="flex items-center gap-1 overflow-x-auto -mx-1 px-1">
      {LINKS.map(({ href, label, icon: Icon, exact }) => {
        const active = exact ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={`shrink-0 inline-flex items-center gap-2 h-9 px-3 rounded-xl text-sm font-bold transition-colors ${
              active ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </Link>
        );
      })}
      <span className="flex-1" />
      <Link
        href="/"
        target="_blank"
        className="shrink-0 inline-flex items-center gap-1.5 h-9 px-3 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100"
      >
        <ExternalLink className="w-4 h-4" />
        <span className="hidden sm:inline">View site</span>
      </Link>
      <form action={logout}>
        <button
          type="submit"
          className="shrink-0 inline-flex items-center gap-1.5 h-9 px-3 rounded-xl text-sm font-semibold text-slate-600 hover:bg-rose-50 hover:text-rose-700"
        >
          <LogOut className="w-4 h-4" />
          <span className="hidden sm:inline">Log out</span>
        </button>
      </form>
    </nav>
  );
}
