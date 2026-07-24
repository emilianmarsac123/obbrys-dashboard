// GET /api/stats-overview — agrège les stats de la Vue d'ensemble en un seul appel.
//
// Définitions retenues (importantes, car la table `jobs` a plusieurs lignes
// par étape — pending/running/done — et pas une ligne par vidéo) :
// - "Une production" = une ligne { etape: 'delivery', statut: 'done' }.
//   C'est le seul signal qui garantit une vidéo générée ET livrée avec succès.
//   Un run qui échoue avant la livraison n'est délibérément PAS compté comme
//   une production.
// - "Taux d'échec" = parmi toutes les lignes en état terminal (statut 'done'
//   ou 'failed', toutes étapes confondues), la proportion de 'failed'. Un run
//   qui échoue au scrape produit une ligne scrape/failed sans jamais atteindre
//   l'étape delivery — ce calcul les capture bien, contrairement à un taux basé
//   uniquement sur l'étape delivery.

const { clientsTable, jobsTable } = require('./_shared/airtableClient');
const logger = require('./_shared/logger');

function debutSemaine(date) {
  const d = new Date(date);
  const jour = d.getDay(); // 0 = dimanche
  const decalage = jour === 0 ? -6 : 1 - jour; // ramène au lundi
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + decalage);
  return d;
}

function formaterEtiquetteSemaine(date) {
  return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
}

exports.handler = async function () {
  try {
    const [clientRecords, jobRecords] = await Promise.all([
      clientsTable.select().all(),
      jobsTable.select({ sort: [{ field: 'timestamp', direction: 'desc' }] }).all(),
    ]);

    const clients = clientRecords.map((r) => r.fields);
    const jobs = jobRecords.map((r) => ({ id: r.id, ...r.fields }));

    const clientsActifs = clients.filter((c) => c.statut === 'actif').length;

    const maintenant = new Date();
    const debutMoisCourant = new Date(maintenant.getFullYear(), maintenant.getMonth(), 1);
    const debutSemaineCourante = debutSemaine(maintenant);

    const livraisonsReussies = jobs.filter((j) => j.etape === 'delivery' && j.statut === 'done');

    const productionsCeMois = livraisonsReussies.filter(
      (j) => new Date(j.timestamp) >= debutMoisCourant
    ).length;
    const productionsCetteSemaine = livraisonsReussies.filter(
      (j) => new Date(j.timestamp) >= debutSemaineCourante
    ).length;

    const terminaux = jobs.filter((j) => j.statut === 'done' || j.statut === 'failed');
    const echecs = terminaux.filter((j) => j.statut === 'failed').length;
    const tauxEchec = terminaux.length ? Math.round((echecs / terminaux.length) * 1000) / 10 : 0;

    // 8 dernières semaines, de la plus ancienne à la plus récente.
    const productionsParSemaine = [];
    for (let i = 7; i >= 0; i--) {
      const debut = new Date(debutSemaineCourante);
      debut.setDate(debut.getDate() - i * 7);
      const fin = new Date(debut);
      fin.setDate(fin.getDate() + 7);

      const total = livraisonsReussies.filter((j) => {
        const t = new Date(j.timestamp);
        return t >= debut && t < fin;
      }).length;

      productionsParSemaine.push({ semaine: formaterEtiquetteSemaine(debut), total });
    }

    const activiteRecente = jobs.slice(0, 15);

    const stats = {
      clientsActifs,
      productionsCeMois,
      productionsCetteSemaine,
      tauxEchec,
      productionsParSemaine,
      activiteRecente,
    };

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(stats),
    };
  } catch (err) {
    logger.error(`stats-overview : ${err.message}`);
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Impossible de calculer les statistiques depuis Airtable' }),
    };
  }
};
