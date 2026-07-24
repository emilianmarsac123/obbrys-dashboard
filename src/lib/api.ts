// Wrappers fetch typés vers les Netlify Functions (exposées sous /api/* via
// une redirection dans netlify.toml). Aucune fonction ici n'invente de donnée :
// en cas d'échec, on lève une erreur claire plutôt que de renvoyer un
// résultat par défaut qui ferait croire à des vraies données.

import type { Client, Job, Periode, Soul, StatsOverview, DemoRequest } from './types';

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`/api/${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options?.headers },
  });

  if (res.status === 401) {
    // Session expirée ou absente : on renvoie vers la page de connexion.
    window.location.href = '/login';
    throw new Error('Session expirée');
  }

  if (!res.ok) {
    const texte = await res.text().catch(() => '');
    throw new Error(`Erreur ${res.status} sur /api/${path}${texte ? ` : ${texte}` : ''}`);
  }

  return res.json() as Promise<T>;
}

export function getClients(): Promise<Client[]> {
  return apiFetch<Client[]>('clients-list');
}

export function getSouls(): Promise<Soul[]> {
  return apiFetch<Soul[]>('souls-list');
}

export function addSoul(data: { nom: string; soul_id: string; description?: string }): Promise<Soul> {
  return apiFetch<Soul>('souls-add', { method: 'POST', body: JSON.stringify(data) });
}

export function getJobs(params?: { client?: string; statut?: string; periode?: Periode }): Promise<Job[]> {
  const query = new URLSearchParams();
  if (params?.client) query.set('client', params.client);
  if (params?.statut) query.set('statut', params.statut);
  if (params?.periode) query.set('periode', params.periode);
  const suffix = query.toString() ? `?${query.toString()}` : '';
  return apiFetch<Job[]>(`jobs-list${suffix}`);
}

export function getStatsOverview(): Promise<StatsOverview> {
  return apiFetch<StatsOverview>('stats-overview');
}

// Les Background Functions Netlify renvoient un 202 vide IMMÉDIATEMENT (le
// pipeline continue de tourner en arrière-plan) — pas de corps JSON à
// attendre ici. Le frontend suit la progression en interrogeant getJobs()
// avec le `nom` qu'il a lui-même envoyé dans la requête.
export async function generateDemo(data: DemoRequest): Promise<void> {
  const res = await fetch('/api/demo-generate-background', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (res.status === 401) {
    window.location.href = '/login';
    throw new Error('Session expirée');
  }

  if (!res.ok) {
    throw new Error(`Échec du déclenchement de la démo (HTTP ${res.status})`);
  }
}
