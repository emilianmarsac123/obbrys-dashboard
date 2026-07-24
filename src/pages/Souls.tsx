import { useEffect, useState } from 'react';
import { getSouls } from '@/lib/api';
import type { Soul } from '@/lib/types';
import SoulList from '@/components/souls/SoulList';
import AddSoulForm from '@/components/souls/AddSoulForm';
import { Skeleton } from '@/components/ui/skeleton';

export default function Souls() {
  const [souls, setSouls] = useState<Soul[] | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    getSouls()
      .then(setSouls)
      .catch((err) => setErreur(err.message));
  }, []);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-foreground">Souls</h1>

      <div className="mb-8 max-w-md">
        <AddSoulForm onAdded={(soul) => setSouls((prev) => (prev ? [...prev, soul] : [soul]))} />
      </div>

      {erreur && <p className="text-status-failed">{erreur}</p>}
      {!erreur && !souls && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
      )}
      {souls && <SoulList souls={souls} />}
    </div>
  );
}
