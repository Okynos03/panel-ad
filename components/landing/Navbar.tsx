import Link from 'next/link';
import { RecolectaLogo, GobiernoLogo } from '@/components/Logos';

export default function Navbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-8 py-4 bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-sm">
      <div className="flex items-center gap-8">
        <Link href="/" className="flex items-center gap-6">
          <RecolectaLogo />
          <div className="w-px h-10 bg-gray-200 hidden sm:block"></div>
          <GobiernoLogo className="hidden sm:flex scale-90 origin-left" />
        </Link>
      </div>

      <div className="hidden md:flex items-center gap-8">
        <Link href="/" className="text-sm font-semibold text-[var(--rc-blue-600)] border-b-2 border-[var(--rc-blue-600)] pb-1">
          Inicio
        </Link>
        <Link href="#como-funciona" className="text-sm font-medium text-[var(--rc-blue-800)] hover:text-[var(--rc-blue-600)] transition-colors pb-1 border-b-2 border-transparent hover:border-[var(--rc-blue-100)]">
          Cómo funciona
        </Link>
        <Link href="#beneficios" className="text-sm font-medium text-[var(--rc-blue-800)] hover:text-[var(--rc-blue-600)] transition-colors pb-1 border-b-2 border-transparent hover:border-[var(--rc-blue-100)]">
          Beneficios
        </Link>
        <Link href="#descargar" className="text-sm font-medium text-[var(--rc-blue-800)] hover:text-[var(--rc-blue-600)] transition-colors pb-1 border-b-2 border-transparent hover:border-[var(--rc-blue-100)]">
          Descargar
        </Link>
        <Link href="#contacto" className="text-sm font-medium text-[var(--rc-blue-800)] hover:text-[var(--rc-blue-600)] transition-colors pb-1 border-b-2 border-transparent hover:border-[var(--rc-blue-100)]">
          Contacto
        </Link>
      </div>

      <div className="flex items-center gap-4">
        <Link
          href="/login"
          className="px-5 py-2 text-sm font-semibold text-[var(--rc-blue-600)] border-2 border-[var(--rc-blue-600)] rounded-full hover:bg-[var(--rc-blue-50)] transition-all duration-200"
        >
          Iniciar sesión
        </Link>
      </div>
    </nav>
  );
}
