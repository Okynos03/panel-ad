import Link from 'next/link';

export default function Navbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 bg-transparent backdrop-blur-sm">
      <Link href="/" className="flex items-center gap-3 group">
        {/* Truck icon */}
        <div className="w-9 h-9 rounded-lg bg-[var(--rc-emerald-500)] flex items-center justify-center transition-transform group-hover:scale-105">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" />
            <path d="M15 18H9" />
            <path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14" />
            <circle cx="17" cy="18" r="2" />
            <circle cx="7" cy="18" r="2" />
          </svg>
        </div>
        <span className="text-white font-semibold text-lg tracking-tight">
          Recolecta Celaya
        </span>
      </Link>

      <div className="flex items-center gap-4">
        <Link
          href="/login"
          className="px-5 py-2.5 text-sm font-medium text-white/90 hover:text-white border border-white/20 rounded-lg hover:bg-white/10 transition-all duration-200"
        >
          Iniciar sesión
        </Link>
      </div>
    </nav>
  );
}
