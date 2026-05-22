import PageHeader from '@/components/admin/PageHeader';

export default function DashboardPage() {
  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Resumen general del sistema de recolección"
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Camiones activos', value: '—', color: 'var(--rc-emerald-500)' },
          { label: 'Rutas activas', value: '—', color: 'var(--rc-emerald-600)' },
          { label: 'Recorridos en curso', value: '—', color: 'var(--rc-amber-500)' },
          { label: 'Alertas pendientes', value: '—', color: 'var(--rc-red-500)' },
        ].map((kpi) => (
          <div key={kpi.label} className="card flex items-center gap-4">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
              style={{ backgroundColor: `${kpi.color}15`, color: kpi.color }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="20" x2="12" y2="10" />
                <line x1="18" y1="20" x2="18" y2="4" />
                <line x1="6" y1="20" x2="6" y2="16" />
              </svg>
            </div>
            <div>
              <p className="text-2xl font-bold text-[var(--rc-slate-900)]">{kpi.value}</p>
              <p className="text-xs text-[var(--rc-slate-500)]">{kpi.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Secondary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Ciudadanos registrados', value: '—' },
          { label: 'Choferes activos', value: '—' },
          { label: 'GPS desconectados', value: '—' },
        ].map((kpi) => (
          <div key={kpi.label} className="card">
            <p className="text-xs text-[var(--rc-slate-500)] mb-1">{kpi.label}</p>
            <p className="text-xl font-bold text-[var(--rc-slate-900)]">{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* Placeholder sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card">
          <h3 className="text-sm font-semibold text-[var(--rc-slate-700)] mb-4">
            Alertas recientes
          </h3>
          <p className="text-sm text-[var(--rc-slate-400)]">
            TODO: Conectar con GET /api/admin/alertas
          </p>
        </div>
        <div className="card">
          <h3 className="text-sm font-semibold text-[var(--rc-slate-700)] mb-4">
            Reportes de chofer
          </h3>
          <p className="text-sm text-[var(--rc-slate-400)]">
            TODO: Conectar con GET /api/admin/reportes-chofer
          </p>
        </div>
      </div>
    </>
  );
}
