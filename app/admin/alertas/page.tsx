import PageHeader from '@/components/admin/PageHeader';
import DataTableSkeleton from '@/components/admin/DataTableSkeleton';

export default function AlertasPage() {
  return (
    <>
      <PageHeader
        title="Alertas"
        description="Alertas administrativas: GPS, SOS, reportes y más"
        actions={
          <button className="btn-primary">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 5v14" /><path d="M5 12h14" />
            </svg>
            Crear alerta
          </button>
        }
      />
      <DataTableSkeleton columns={6} rows={8} />
    </>
  );
}
