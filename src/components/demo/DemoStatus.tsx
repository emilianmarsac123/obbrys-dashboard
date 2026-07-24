import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { getJobs } from '@/lib/api';
import type { Job } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const INTERVALLE_MS = 5000;

const labelsEtape: Record<Job['etape'], string> = {
  scrape: 'Récupération des produits',
  script: 'Rédaction du script',
  video: 'Génération de la vidéo',
  delivery: 'Envoi WhatsApp',
};

export default function DemoStatus({ nom, onNouvelleDemo }: { nom: string; onNouvelleDemo: () => void }) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [erreur, setErreur] = useState<string | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    let annule = false;

    async function poll() {
      try {
        const resultat = await getJobs({ client: nom });
        if (!annule) setJobs(resultat);
      } catch (err) {
        if (!annule) setErreur(err instanceof Error ? err.message : 'Erreur de suivi');
      }
    }

    poll();
    intervalRef.current = setInterval(poll, INTERVALLE_MS);
    return () => {
      annule = true;
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [nom]);

  const echec = jobs.find((j) => j.statut === 'failed');
  const livraisonReussie = jobs.find((j) => j.etape === 'delivery' && j.statut === 'done');
  const videoSansLivraison =
    !jobs.some((j) => j.etape === 'delivery') && jobs.find((j) => j.etape === 'video' && j.statut === 'done');
  const succes = livraisonReussie || videoSansLivraison;

  // Une fois terminé (succès ou échec), on arrête le polling.
  useEffect(() => {
    if ((succes || echec) && intervalRef.current) {
      clearInterval(intervalRef.current);
    }
  }, [succes, echec]);

  const dernierJob = jobs[0]; // jobs-list trie déjà du plus récent au plus ancien

  return (
    <Card className="obbrys-card-shadow max-w-xl border-border">
      <CardContent className="space-y-4 pt-6">
        <p className="font-medium text-foreground">{nom}</p>

        {erreur && <p className="text-status-failed">{erreur}</p>}

        {!erreur && !succes && !echec && (
          <div className="flex items-center gap-2 text-foreground">
            <Loader2 className="size-4 animate-spin text-primary" />
            <span>
              En cours... {dernierJob ? labelsEtape[dernierJob.etape] : 'Démarrage'}
            </span>
          </div>
        )}

        {succes && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-status-done">
              <CheckCircle2 className="size-5" />
              <span className="font-medium">
                {livraisonReussie ? 'Vidéo envoyée !' : 'Vidéo prête !'}
              </span>
            </div>
            {succes.video_url && (
              <a
                href={succes.video_url}
                target="_blank"
                rel="noreferrer"
                className="text-sm text-primary hover:underline"
              >
                Voir la vidéo
              </a>
            )}
            <Button onClick={onNouvelleDemo} variant="outline">
              Lancer une autre démo
            </Button>
          </div>
        )}

        {echec && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-status-failed">
              <XCircle className="size-5" />
              <span className="font-medium">Échec — {labelsEtape[echec.etape]}</span>
            </div>
            {echec.erreur && <p className="text-sm text-muted-foreground">{echec.erreur}</p>}
            <Button onClick={onNouvelleDemo} variant="outline">
              Réessayer
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
