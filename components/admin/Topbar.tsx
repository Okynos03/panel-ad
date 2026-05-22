'use client';

import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Bell, Search, Download, LogOut } from 'lucide-react';

export default function Topbar() {
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  }

  return (
    <header className="h-[var(--topbar-height)] px-8 flex items-center justify-between bg-white border-b border-gray-100 shrink-0">
      <div className="flex items-center gap-3">
        <h2 className="text-xl font-bold text-[var(--rc-blue-800)]">
          Panel de administración
        </h2>
      </div>

      <div className="flex items-center gap-4">
        {/* Search Bar */}
        <div className="relative hidden md:flex items-center">
          <Search className="absolute left-3 text-gray-400" size={18} />
          <input 
            type="text" 
            placeholder="Buscar rutas, camiones o personal" 
            className="pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--rc-blue-500)] focus:border-transparent w-[300px] transition-all"
          />
        </div>

        {/* Download Report Button */}
        <button className="hidden md:flex items-center gap-2 px-4 py-2 bg-[var(--rc-blue-800)] text-white text-sm font-medium rounded-lg hover:bg-[var(--rc-blue-700)] transition-colors">
          <Download size={16} />
          Descargar reporte
        </button>

        <div className="w-px h-6 bg-gray-200 mx-2"></div>

        {/* Notifications */}
        <button
          type="button"
          className="relative w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-50 text-gray-500 transition-colors"
          title="Notificaciones"
        >
          <Bell size={20} />
          <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
        </button>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="flex items-center justify-center w-10 h-10 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
          title="Cerrar sesión"
        >
          <LogOut size={20} />
        </button>
      </div>
    </header>
  );
}
