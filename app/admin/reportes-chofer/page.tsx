import PageHeader from '@/components/admin/PageHeader';
import DataTableSkeleton from '@/components/admin/DataTableSkeleton';

export default function ReportesChoferPage() {
  return (
    <>
      <PageHeader
        title="Reportes de Chofer"
        description="Reportes enviados por choferes durante sus recorridos"
      />
      <DataTableSkeleton columns={6} rows={8} />
    </>
  );
}
