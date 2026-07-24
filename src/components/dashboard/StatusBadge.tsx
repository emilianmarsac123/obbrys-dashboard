import { Badge } from '@/components/ui/badge';
import type { StatutJob } from '@/lib/types';

const styles: Record<StatutJob, string> = {
  done: 'bg-status-done-bg text-status-done',
  running: 'bg-status-running-bg text-status-running',
  failed: 'bg-status-failed-bg text-status-failed',
  pending: 'bg-muted text-muted-foreground',
};

const labels: Record<StatutJob, string> = {
  done: 'Terminé',
  running: 'En cours',
  failed: 'Échoué',
  pending: 'En attente',
};

export default function StatusBadge({ statut }: { statut: StatutJob }) {
  return (
    <Badge className={`${styles[statut]} border-transparent font-medium`}>{labels[statut]}</Badge>
  );
}
