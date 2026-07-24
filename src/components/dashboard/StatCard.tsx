import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface Props {
  titre: string;
  valeur: string | number;
  accent?: boolean; // fond orange plein pour la carte la plus importante
}

export default function StatCard({ titre, valeur, accent = false }: Props) {
  return (
    <Card
      className={
        accent
          ? 'border-transparent bg-primary text-primary-foreground obbrys-card-shadow'
          : 'border-border bg-card obbrys-card-shadow'
      }
    >
      <CardHeader className="pb-2">
        <CardTitle className={`text-sm font-medium ${accent ? 'text-primary-foreground/85' : 'text-muted-foreground'}`}>
          {titre}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-3xl font-bold">{valeur}</p>
      </CardContent>
    </Card>
  );
}
