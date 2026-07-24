// Types partagés entre le frontend et les Netlify Functions.
// Reflètent exactement les champs des tables Airtable — aucune donnée inventée.

export type StatutClient = 'onboarding' | 'actif' | 'pause';
export type TypeCible = 'ecommerce' | 'commerce_premium' | 'artisan';

export interface Client {
  id: string; // record id Airtable
  brand_name: string;
  source_produits: string;
  phone_number?: string;
  higgsfield_soul_id?: string;
  statut: StatutClient;
  ton_interdits?: string;
  type_cible: TypeCible;
}

export type EtapeJob = 'scrape' | 'script' | 'video' | 'delivery';
export type StatutJob = 'pending' | 'running' | 'done' | 'failed';

export interface Job {
  id: string; // record id Airtable
  client: string; // nom du client (brand_name)
  etape: EtapeJob;
  statut: StatutJob;
  timestamp: string; // ISO 8601
  erreur?: string;
  video_url?: string;
}

export interface Soul {
  id: string; // record id Airtable
  nom: string;
  soul_id: string;
  description?: string;
}

export interface StatsOverview {
  clientsActifs: number;
  productionsCeMois: number;
  productionsCetteSemaine: number;
  tauxEchec: number; // pourcentage, ex: 4.2
  productionsParSemaine: { semaine: string; total: number }[]; // 8 dernières semaines
  activiteRecente: Job[]; // 15 derniers jobs
}

export type Periode = 'semaine' | 'mois' | 'tout';

// Le frontend résout déjà toutes les infos nécessaires (il a la liste des
// clients et des Souls en mémoire pour les menus déroulants) et envoie un
// payload prêt à l'emploi — la Background Function n'a pas besoin de
// re-consulter Airtable pour retrouver le client ou le Soul.
export interface DemoRequest {
  nom: string; // brand_name réel si client existant, sinon "Démo <hostname>"
  sourceProduits: string; // URL Shopify
  phoneNumber?: string; // présent seulement si client existant avec un numéro (sinon pas de livraison WhatsApp)
  tonInterdits?: string;
  typeCible?: string;
  higgsfieldSoulId: string; // soul_id Higgsfield réel (déjà résolu depuis la table souls)
  demandeSpecifique?: string;
}
