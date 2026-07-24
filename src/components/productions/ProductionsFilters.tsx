import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { Client, Periode, StatutJob } from '@/lib/types';

interface Props {
  periode: Periode;
  onPeriodeChange: (p: Periode) => void;
  statut?: StatutJob | 'tous';
  onStatutChange?: (s: StatutJob | 'tous') => void;
  clientId?: string;
  onClientChange?: (c: string) => void;
  clients?: Client[];
}

const periodes: { value: Periode; label: string }[] = [
  { value: 'semaine', label: 'Cette semaine' },
  { value: 'mois', label: 'Ce mois' },
  { value: 'tout', label: 'Tout' },
];

const statuts: { value: StatutJob | 'tous'; label: string }[] = [
  { value: 'tous', label: 'Tous les statuts' },
  { value: 'done', label: 'Terminé' },
  { value: 'running', label: 'En cours' },
  { value: 'failed', label: 'Échoué' },
  { value: 'pending', label: 'En attente' },
];

export default function ProductionsFilters({
  periode,
  onPeriodeChange,
  statut,
  onStatutChange,
  clientId,
  onClientChange,
  clients,
}: Props) {
  return (
    <div className="mb-4 flex flex-wrap gap-3">
      {clients && onClientChange && (
        <Select value={clientId || 'tous'} onValueChange={(v) => onClientChange(v === 'tous' ? '' : v)}>
          <SelectTrigger className="w-52 bg-card">
            <SelectValue placeholder="Tous les clients" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="tous">Tous les clients</SelectItem>
            {clients.map((c) => (
              <SelectItem key={c.id} value={c.brand_name}>
                {c.brand_name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      {onStatutChange && (
        <Select value={statut || 'tous'} onValueChange={(v) => onStatutChange(v as StatutJob | 'tous')}>
          <SelectTrigger className="w-44 bg-card">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {statuts.map((s) => (
              <SelectItem key={s.value} value={s.value}>
                {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      <Select value={periode} onValueChange={(v) => onPeriodeChange(v as Periode)}>
        <SelectTrigger className="w-44 bg-card">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {periodes.map((p) => (
            <SelectItem key={p.value} value={p.value}>
              {p.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
