'use client';

import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function Topbar() {
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  }

  return (
    <header className="admin-topbar justify-between">
      <div className="flex items-center gap-3">
        <h2 className="text-sm font-medium text-[var(--rc-slate-500)]">
          Panel de Administración
        </h2>
      </div>

      <div className="flex items-center gap-3">
        {/* Notifications bell (placeholder) */}
        <button
          type="button"
          className="relative w-9 h-9 flex items-center justify-center rounded-lg hover:bg-[var(--muted)] transition-colors"
          title="Notificaciones"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--rc-slate-500)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
            <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
          </svg>
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[var(--rc-red-500)] rounded-full" />
        </button>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 px-3 py-1.5 text-sm text-[var(--rc-slate-500)] hover:text-[var(--rc-slate-700)] hover:bg-[var(--muted)] rounded-lg transition-colors"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          Salir
        </button>
      </div>
    </header>
  );
}
