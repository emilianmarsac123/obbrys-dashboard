import { Link } from 'react-router-dom';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import type { Client } from '@/lib/types';

const statutLabels: Record<Client['statut'], string> = {
  onboarding: 'Onboarding',
  actif: 'Actif',
  pause: 'En pause',
};

const statutStyles: Record<Client['statut'], string> = {
  onboarding: 'bg-muted text-muted-foreground',
  actif: 'bg-status-done-bg text-status-done',
  pause: 'bg-status-running-bg text-status-running',
};

export default function ClientList({ clients }: { clients: Client[] }) {
  if (!clients.length) {
    return <p className="text-muted-foreground">Aucun client pour le moment.</p>;
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card obbrys-card-shadow">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Marque</TableHead>
            <TableHead>Type de cible</TableHead>
            <TableHead>Statut</TableHead>
            <TableHead>Téléphone</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {clients.map((client) => (
            <TableRow key={client.id} className="cursor-pointer">
              <TableCell className="font-medium">
                {client.brand_name ? (
                  <Link to={`/clients/${encodeURIComponent(client.brand_name)}`} className="hover:underline">
                    {client.brand_name}
                  </Link>
                ) : (
                  <span className="text-muted-foreground">Fiche incomplète</span>
                )}
              </TableCell>
              <TableCell className="text-muted-foreground">{client.type_cible || '—'}</TableCell>
              <TableCell>
                {client.statut ? (
                  <Badge className={`${statutStyles[client.statut]} border-transparent font-medium`}>
                    {statutLabels[client.statut]}
                  </Badge>
                ) : (
                  <span className="text-muted-foreground">—</span>
                )}
              </TableCell>
              <TableCell className="text-muted-foreground">{client.phone_number || '—'}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
