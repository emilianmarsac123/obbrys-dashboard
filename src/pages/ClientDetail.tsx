import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { getJobs } from '@/lib/api';
import type { Job, Periode } from '@/lib/types';
import ProductionsTable from '@/components/productions/ProductionsTable';
import ProductionsFilters from '@/components/productions/ProductionsFilters';
import { Skeleton } from '@/components/ui/skeleton';

function estCeMois(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
}

export default function ClientDetail() {
  const { brandName } = useParams();
  const [periode, setPeriode] = useState<Periode>('tout');
  const [jobs, setJobs] = useState<Job[] | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    if (!brandName) return;
    setJobs(null);
    getJobs({ client: brandName, periode })
      .then(setJobs)
      .catch((err) => setErreur(err.message));
  }, [brandName, periode]);

  const productionsCeMois = jobs?.filter((j) => estCeMois(j.timestamp)).length ?? null;

  return (
    <div>
      <Link to="/clients" className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Retour aux clients
      </Link>

      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">{brandName}</h1>
        {productionsCeMois !== null && (
          <p className="text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">{productionsCeMois}</span> production
            {productionsCeMois > 1 ? 's' : ''} ce mois-ci
          </p>
        )}
      </div>

      <ProductionsFilters periode={periode} onPeriodeChange={setPeriode} />

      {erreur && <p className="text-status-failed">{erreur}</p>}
      {!erreur && !jobs && (
        <div className="space-y-2">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      )}
      {jobs && <ProductionsTable jobs={jobs} />}
    </div>
  );
}
