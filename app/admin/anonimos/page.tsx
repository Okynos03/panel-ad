import PageHeader from '@/components/admin/PageHeader';
import DataTableSkeleton from '@/components/admin/DataTableSkeleton';

export default function AnonimosPage() {
  return (
    <>
      <PageHeader
        title="Sesiones Anónimas"
        description="Monitoreo de sesiones anónimas y actividad limitada"
      />
      <DataTableSkeleton columns={5} rows={8} />
    </>
  );
}
