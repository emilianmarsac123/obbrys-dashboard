import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Soul } from '@/lib/types';

export default function SoulList({ souls }: { souls: Soul[] }) {
  if (!souls.length) {
    return <p className="text-muted-foreground">Aucun Soul configuré pour le moment.</p>;
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {souls.map((soul) => (
        <Card key={soul.id} className="obbrys-card-shadow border-border">
          <CardHeader>
            <CardTitle className="text-base">
              {soul.nom || <span className="text-muted-foreground">Fiche incomplète</span>}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            <p className="font-mono text-xs text-muted-foreground">{soul.soul_id || '—'}</p>
            {soul.description && <p className="text-sm text-foreground">{soul.description}</p>}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
