import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { addSoul } from '@/lib/api';
import type { Soul } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';

export default function AddSoulForm({ onAdded }: { onAdded: (soul: Soul) => void }) {
  const [nom, setNom] = useState('');
  const [soulId, setSoulId] = useState('');
  const [description, setDescription] = useState('');
  const [enCours, setEnCours] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!nom.trim() || !soulId.trim()) {
      toast.error('Le nom et le soul_id sont obligatoires.');
      return;
    }

    setEnCours(true);
    try {
      const soul = await addSoul({ nom: nom.trim(), soul_id: soulId.trim(), description: description.trim() });
      onAdded(soul);
      toast.success(`Soul "${soul.nom}" ajouté.`);
      setNom('');
      setSoulId('');
      setDescription('');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Échec de l'ajout du Soul");
    } finally {
      setEnCours(false);
    }
  }

  return (
    <Card className="obbrys-card-shadow border-border">
      <CardHeader>
        <CardTitle className="text-base">Ajouter un Soul</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="soul-nom">Nom</Label>
            <Input
              id="soul-nom"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              placeholder="Streetwear dynamique"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="soul-id">Soul ID (Higgsfield)</Label>
            <Input id="soul-id" value={soulId} onChange={(e) => setSoulId(e.target.value)} placeholder="soul_abc123" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="soul-description">Description</Label>
            <Textarea
              id="soul-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="À quoi correspond ce style ?"
              rows={3}
            />
          </div>
          <Button type="submit" disabled={enCours} className="bg-primary text-primary-foreground hover:bg-primary/90">
            {enCours && <Loader2 className="mr-2 size-4 animate-spin" />}
            Ajouter
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
