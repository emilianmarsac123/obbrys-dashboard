import { useEffect, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { getClients, getSouls, generateDemo } from '@/lib/api';
import type { Client, DemoRequest, Soul } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';

type Mode = 'existant' | 'manuel';

function nomAffichagePourUrl(url: string): string {
  try {
    return `Démo ${new URL(url).hostname}`;
  } catch {
    return 'Démo';
  }
}

export default function NewDemoForm({ onLancee }: { onLancee: (nom: string) => void }) {
  const [clients, setClients] = useState<Client[]>([]);
  const [souls, setSouls] = useState<Soul[]>([]);

  const [mode, setMode] = useState<Mode>('existant');
  const [clientId, setClientId] = useState('');
  const [shopUrl, setShopUrl] = useState('');
  const [soulId, setSoulId] = useState('');
  const [demandeSpecifique, setDemandeSpecifique] = useState('');
  const [enCours, setEnCours] = useState(false);

  useEffect(() => {
    getClients().then(setClients).catch(() => {});
    getSouls().then(setSouls).catch(() => {});
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    const soul = souls.find((s) => s.id === soulId);
    if (!soul) {
      toast.error('Choisis un Soul.');
      return;
    }

    let payload: DemoRequest;

    if (mode === 'existant') {
      const client = clients.find((c) => c.id === clientId);
      if (!client) {
        toast.error('Choisis un client.');
        return;
      }
      if (!client.source_produits) {
        toast.error("Ce client n'a pas d'URL Shopify enregistrée.");
        return;
      }
      payload = {
        nom: client.brand_name,
        sourceProduits: client.source_produits,
        phoneNumber: client.phone_number,
        tonInterdits: client.ton_interdits,
        typeCible: client.type_cible,
        higgsfieldSoulId: soul.soul_id,
        demandeSpecifique: demandeSpecifique.trim() || undefined,
      };
    } else {
      if (!shopUrl.trim() || !/^https?:\/\//i.test(shopUrl.trim())) {
        toast.error('Entre une URL Shopify valide (https://...).');
        return;
      }
      payload = {
        nom: nomAffichagePourUrl(shopUrl.trim()),
        sourceProduits: shopUrl.trim(),
        higgsfieldSoulId: soul.soul_id,
        demandeSpecifique: demandeSpecifique.trim() || undefined,
      };
    }

    setEnCours(true);
    try {
      await generateDemo(payload);
      onLancee(payload.nom);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Échec du déclenchement de la démo');
      setEnCours(false);
    }
  }

  return (
    <Card className="obbrys-card-shadow max-w-xl border-border">
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="flex gap-2">
            <Button
              type="button"
              variant={mode === 'existant' ? 'default' : 'outline'}
              className={mode === 'existant' ? 'bg-primary text-primary-foreground hover:bg-primary/90' : ''}
              onClick={() => setMode('existant')}
            >
              Client existant
            </Button>
            <Button
              type="button"
              variant={mode === 'manuel' ? 'default' : 'outline'}
              className={mode === 'manuel' ? 'bg-primary text-primary-foreground hover:bg-primary/90' : ''}
              onClick={() => setMode('manuel')}
            >
              URL Shopify manuelle
            </Button>
          </div>

          {mode === 'existant' ? (
            <div className="space-y-1.5">
              <Label>Client</Label>
              <Select value={clientId} onValueChange={setClientId}>
                <SelectTrigger className="w-full bg-card">
                  <SelectValue placeholder="Choisir un client" />
                </SelectTrigger>
                <SelectContent>
                  {clients.map((c) => (
                    <SelectItem key={c.id} value={c.id} disabled={!c.brand_name}>
                      {c.brand_name || 'Fiche incomplète'}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ) : (
            <div className="space-y-1.5">
              <Label htmlFor="shop-url">URL Shopify</Label>
              <Input
                id="shop-url"
                value={shopUrl}
                onChange={(e) => setShopUrl(e.target.value)}
                placeholder="https://maboutique.com"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <Label>Soul</Label>
            <Select value={soulId} onValueChange={setSoulId}>
              <SelectTrigger className="w-full bg-card">
                <SelectValue placeholder="Choisir un Soul" />
              </SelectTrigger>
              <SelectContent>
                {souls.map((s) => (
                  <SelectItem key={s.id} value={s.id} disabled={!s.nom}>
                    {s.nom || 'Fiche incomplète'}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {!souls.length && (
              <p className="text-xs text-muted-foreground">
                Aucun Soul disponible — ajoutes-en un depuis la page Souls.
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="demande">Demande spécifique (optionnel)</Label>
            <Textarea
              id="demande"
              value={demandeSpecifique}
              onChange={(e) => setDemandeSpecifique(e.target.value)}
              placeholder="Ex: insiste sur la promotion actuelle"
              rows={3}
            />
          </div>

          <Button
            type="submit"
            disabled={enCours}
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
          >
            {enCours && <Loader2 className="mr-2 size-4 animate-spin" />}
            Générer la démo
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
