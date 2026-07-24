import { useEffect, useState } from 'react';
import { getClients, getJobs } from '@/lib/api';
import type { Client, Job, Periode, StatutJob } from '@/lib/types';
import ProductionsTable from '@/components/productions/ProductionsTable';
import ProductionsFilters from '@/components/productions/ProductionsFilters';
import { Skeleton } from '@/components/ui/skeleton';

export default function Productions() {
  const [clients, setClients] = useState<Client[]>([]);
  const [periode, setPeriode] = useState<Periode>('tout');
  const [statut, setStatut] = useState<StatutJob | 'tous'>('tous');
  const [clientId, setClientId] = useState('');
  const [jobs, setJobs] = useState<Job[] | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    getClients()
      .then(setClients)
      .catch(() => {
        /* la liste de clients pour le filtre n'est pas critique — on continue sans si ça échoue */
      });
  }, []);

  useEffect(() => {
    setJobs(null);
    getJobs({
      client: clientId || undefined,
      statut: statut === 'tous' ? undefined : statut,
      periode,
    })
      .then(setJobs)
      .catch((err) => setErreur(err.message));
  }, [clientId, statut, periode]);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-foreground">Productions</h1>

      <ProductionsFilters
        periode={periode}
        onPeriodeChange={setPeriode}
        statut={statut}
        onStatutChange={setStatut}
        clientId={clientId}
        onClientChange={setClientId}
        clients={clients}
      />

      {erreur && <p className="text-status-failed">{erreur}</p>}
      {!erreur && !jobs && (
        <div className="space-y-2">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      )}
      {jobs && <ProductionsTable jobs={jobs} showClient />}
    </div>
  );
}
