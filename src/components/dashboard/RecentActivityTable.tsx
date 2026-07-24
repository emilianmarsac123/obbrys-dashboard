import type { Job } from '@/lib/types';
import ProductionsTable from '@/components/productions/ProductionsTable';

export default function RecentActivityTable({ jobs }: { jobs: Job[] }) {
  return (
    <div>
      <h2 className="mb-3 text-sm font-medium text-muted-foreground">Activité récente</h2>
      <ProductionsTable jobs={jobs} showClient />
    </div>
  );
}
