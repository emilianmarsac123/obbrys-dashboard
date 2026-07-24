import { useEffect, useState } from 'react';
import { getClients } from '@/lib/api';
import type { Client } from '@/lib/types';
import ClientList from '@/components/clients/ClientList';
import { Skeleton } from '@/components/ui/skeleton';

export default function Clients() {
  const [clients, setClients] = useState<Client[] | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    getClients()
      .then(setClients)
      .catch((err) => setErreur(err.message));
  }, []);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-foreground">Clients</h1>

      {erreur && <p className="text-status-failed">{erreur}</p>}
      {!erreur && !clients && (
        <div className="space-y-2">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      )}
      {clients && <ClientList clients={clients} />}
    </div>
  );
}
