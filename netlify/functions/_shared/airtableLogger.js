// Ecrit une ligne dans la table `jobs` d'Airtable à chaque changement d'état
// d'un client (pending -> running -> done/failed).
//
// Copie de obbrys-outil/services/airtableLogger.js, adaptée pour utiliser le
// client Airtable partagé (airtableClient.js) plutôt que de recréer sa propre
// connexion.

const { jobsTable } = require('./airtableClient');
const logger = require('./logger');
const { withRetry } = require('./retry');

/**
 * Log un job dans Airtable.
 * @param {string} client - nom du client (brand_name)
 * @param {string} etape - scrape | script | video | delivery
 * @param {string} statut - pending | running | done | failed
 * @param {Object} extra - champs optionnels : { erreur, video_url }
 */
async function logJob(client, etape, statut, extra = {}) {
  const fields = {
    client,
    etape,
    statut,
    timestamp: new Date().toISOString(),
  };

  if (extra.erreur) fields.erreur = String(extra.erreur).slice(0, 1000);
  if (extra.video_url) fields.video_url = extra.video_url;

  try {
    const record = await withRetry(
      () => jobsTable.create([{ fields }]),
      { retries: 2, delayMs: 1000, label: `Airtable logJob (${client}/${etape}/${statut})` }
    );
    logger.info(`Job loggé : ${client} / ${etape} / ${statut}`);
    return record;
  } catch (err) {
    // On ne veut JAMAIS faire planter le programme à cause d'un souci de log.
    logger.error(`Impossible de logger le job dans Airtable (${client}/${etape}/${statut}) : ${err.message}`);
    return null;
  }
}

module.exports = { logJob };
