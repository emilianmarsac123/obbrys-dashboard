// Edge Function : protège tout le dashboard par mot de passe.
// S'exécute AVANT que la page ou la fonction demandée soit servie (voir le
// binding sur path="/*" dans netlify.toml — ça couvre aussi /api/*, donc on
// ne peut pas contourner le mot de passe en appelant une fonction directement).
//
// ⚠️ Approche retenue après un vrai bug rencontré en test : essayer de lister
// à la main toutes les extensions/chemins de fichiers statiques à laisser
// passer est fragile — en mode `netlify dev`, Vite sert des dizaines de
// chemins internes différents (/@vite/client, /@react-refresh, /src/main.tsx,
// etc.) et en oublier un seul provoque une boucle de redirection. On protège
// plutôt seulement deux catégories de requêtes, identifiées de façon fiable :
//   1. Les appels de données (/api/*, /.netlify/functions/*)
//   2. Les navigations de page (chargement direct d'une URL dans le
//      navigateur, détecté via le header standard `Sec-Fetch-Mode: navigate`)
// Tout le reste (scripts, styles, polices, modules JS...) passe sans
// vérification — ces fichiers ne contiennent aucune donnée sensible, que ce
// soit en dev ou en prod (le code de l'app n'est pas un secret).

import type { Context } from '@netlify/edge-functions';

const NOM_COOKIE = 'obbrys_session';
const DUREE_COOKIE_SECONDES = 60 * 60 * 24 * 7; // 7 jours

async function hashMotDePasse(motDePasse: string): Promise<string> {
  const donnees = new TextEncoder().encode(motDePasse);
  const hashBuffer = await crypto.subtle.digest('SHA-256', donnees);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function reponseJson(statut: number, corps: unknown): Response {
  return new Response(JSON.stringify(corps), {
    status: statut,
    headers: { 'Content-Type': 'application/json' },
  });
}

export default async (request: Request, context: Context) => {
  const url = new URL(request.url);
  const motDePasseAttendu = Deno.env.get('DASHBOARD_PASSWORD');

  if (!motDePasseAttendu) {
    // Filet de sécurité : si la variable d'environnement n'est pas configurée,
    // on bloque tout plutôt que de laisser le dashboard grand ouvert.
    return reponseJson(500, { error: 'DASHBOARD_PASSWORD non configuré côté serveur.' });
  }

  // La page de connexion elle-même est toujours accessible.
  if (url.pathname === '/login') {
    return context.next();
  }

  // Soumission du mot de passe depuis la page de connexion.
  if (url.pathname === '/login-submit' && request.method === 'POST') {
    let motDePasseRecu = '';
    try {
      const body = await request.json();
      motDePasseRecu = String(body.password || '');
    } catch {
      return reponseJson(400, { error: 'Requête invalide' });
    }

    if (motDePasseRecu !== motDePasseAttendu) {
      return reponseJson(401, { error: 'Mot de passe incorrect' });
    }

    const hash = await hashMotDePasse(motDePasseAttendu);
    const response = reponseJson(200, { ok: true });
    context.cookies.set({
      name: NOM_COOKIE,
      value: hash,
      path: '/',
      httpOnly: true,
      secure: true,
      sameSite: 'Lax',
      maxAge: DUREE_COOKIE_SECONDES,
    });
    return response;
  }

  const estAppelDeDonnees =
    url.pathname.startsWith('/api/') || url.pathname.startsWith('/.netlify/functions/');
  const estNavigationDePage = request.headers.get('sec-fetch-mode') === 'navigate';

  // Ni un appel de données ni une navigation de page : fichier statique,
  // module JS, police... on laisse passer sans vérification.
  if (!estAppelDeDonnees && !estNavigationDePage) {
    return context.next();
  }

  const cookieRecu = context.cookies.get(NOM_COOKIE);
  const hashAttendu = await hashMotDePasse(motDePasseAttendu);

  if (cookieRecu === hashAttendu) {
    return context.next();
  }

  // Pas de session valide : les appels de données renvoient un 401 JSON (le
  // frontend sait rebondir vers /login), les navigations de page sont
  // redirigées directement.
  if (estAppelDeDonnees) {
    return reponseJson(401, { error: 'Non authentifié' });
  }

  return Response.redirect(new URL('/login', url), 302);
};

export const config = { path: '/*' };
