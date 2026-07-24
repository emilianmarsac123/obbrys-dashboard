import { useEffect, useState } from 'react';
import { getStatsOverview } from '@/lib/api';
import type { StatsOverview } from '@/lib/types';
import StatCard from '@/components/dashboard/StatCard';
import ProductionsChart from '@/components/dashboard/ProductionsChart';
import RecentActivityTable from '@/components/dashboard/RecentActivityTable';
import { Skeleton } from '@/components/ui/skeleton';

export default function Overview() {
  const [stats, setStats] = useState<StatsOverview | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    getStatsOverview()
      .then(setStats)
      .catch((err) => setErreur(err.message));
  }, []);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-foreground">Vue d'ensemble</h1>

      {erreur && <p className="text-status-failed">{erreur}</p>}

      {!erreur && !stats && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
          </div>
          <Skeleton className="h-64 w-full" />
        </div>
      )}

      {stats && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard titre="Clients actifs" valeur={stats.clientsActifs} accent />
            <StatCard titre="Productions ce mois-ci" valeur={stats.productionsCeMois} />
            <StatCard titre="Productions cette semaine" valeur={stats.productionsCetteSemaine} />
            <StatCard titre="Taux d'échec" valeur={`${stats.tauxEchec}%`} />
          </div>

          <ProductionsChart data={stats.productionsParSemaine} />

          <RecentActivityTable jobs={stats.activiteRecente} />
        </div>
      )}
    </div>
  );
}
