import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import StatusBadge from '@/components/dashboard/StatusBadge';
import type { Job } from '@/lib/types';
import { ExternalLink } from 'lucide-react';

function formaterDate(iso: string) {
  return new Date(iso).toLocaleString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function ProductionsTable({ jobs, showClient = false }: { jobs: Job[]; showClient?: boolean }) {
  if (!jobs.length) {
    return <p className="text-muted-foreground">Aucune production pour le moment.</p>;
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card obbrys-card-shadow">
      <Table>
        <TableHeader>
          <TableRow>
            {showClient && <TableHead>Client</TableHead>}
            <TableHead>Étape</TableHead>
            <TableHead>Statut</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Vidéo</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {jobs.map((job) => (
            <TableRow key={job.id}>
              {showClient && <TableCell className="font-medium">{job.client}</TableCell>}
              <TableCell className="capitalize">{job.etape}</TableCell>
              <TableCell>
                <StatusBadge statut={job.statut} />
              </TableCell>
              <TableCell className="text-muted-foreground">{formaterDate(job.timestamp)}</TableCell>
              <TableCell>
                {job.video_url ? (
                  <a
                    href={job.video_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-primary hover:underline"
                  >
                    Voir <ExternalLink className="size-3.5" />
                  </a>
                ) : (
                  <span className="text-muted-foreground">—</span>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
