// POST /api/demo-generate-background — déclenche le pipeline complet
// (scrape → script → vidéo → livraison) pour la page "Nouvelle démo".
//
// Background Function Netlify : le suffixe "-background" dans le nom du
// fichier fait que Netlify répond 202 (accepté) au frontend IMMÉDIATEMENT,
// puis continue d'exécuter cette fonction en arrière-plan (jusqu'à 15
// minutes) — exactement ce qu'il faut pour la génération vidéo Higgsfield,
// qui peut prendre plusieurs minutes. Le frontend suit la progression en
// interrogeant /api/jobs-list (chaque étape est déjà loggée au fur et à
// mesure via logJob, pending → running → done/failed).
//
// Logique reprise de obbrys-outil/index.js (traiterUnClient), adaptée pour
// recevoir un payload déjà résolu par le frontend (nom, source_produits,
// soul_id...) plutôt que de relire Airtable pour retrouver le client.

const { logJob } = require('./_shared/airtableLogger');
const { scraperProduitsShopify } = require('./_shared/scraper');
const { genererScript } = require('./_shared/scriptGenerator');
const { genererVideo } = require('./_shared/videoGenerator');
const { livrerVideo } = require('./_shared/deliveryService');
const logger = require('./_shared/logger');

exports.handler = async function (event) {
  let payload;
  try {
    payload = JSON.parse(event.body || '{}');
  } catch {
    logger.error('demo-generate-background : corps de requête JSON invalide');
    return { statusCode: 400 };
  }

  const { nom, sourceProduits, phoneNumber, tonInterdits, typeCible, higgsfieldSoulId, demandeSpecifique } =
    payload;

  if (!nom || !sourceProduits || !higgsfieldSoulId) {
    logger.error('demo-generate-background : champs obligatoires manquants (nom, sourceProduits, higgsfieldSoulId)');
    return { statusCode: 400 };
  }

  const client = {
    brand_name: nom,
    source_produits: sourceProduits,
    phone_number: phoneNumber || undefined,
    ton_interdits: tonInterdits || '',
    type_cible: typeCible || 'ecommerce',
    higgsfield_soul_id: higgsfieldSoulId,
  };

  logger.info(`--- Nouvelle démo : "${nom}" ---`);

  try {
    // 1. SCRAPE
    await logJob(nom, 'scrape', 'pending');
    await logJob(nom, 'scrape', 'running');
    const produits = await scraperProduitsShopify(client.source_produits);

    if (!produits.length) {
      await logJob(nom, 'scrape', 'failed', { erreur: 'Aucun produit trouvé' });
      logger.error(`Aucun produit trouvé pour "${nom}", arrêt.`);
      return { statusCode: 202 };
    }
    await logJob(nom, 'scrape', 'done');

    const produit = produits[0];

    // 2. SCRIPT
    await logJob(nom, 'script', 'pending');
    await logJob(nom, 'script', 'running');
    const script = await genererScript(client, produit, demandeSpecifique);

    if (!script) {
      await logJob(nom, 'script', 'failed', { erreur: 'Génération du script échouée' });
      logger.error(`Génération du script échouée pour "${nom}", arrêt.`);
      return { statusCode: 202 };
    }
    await logJob(nom, 'script', 'done');

    // 3. VIDÉO
    await logJob(nom, 'video', 'pending');
    await logJob(nom, 'video', 'running');
    const resultatVideo = await genererVideo(client, script);

    if (resultatVideo.statut !== 'done') {
      await logJob(nom, 'video', 'failed', {
        erreur: resultatVideo.erreur || `Statut final : ${resultatVideo.statut}`,
      });
      logger.error(`Vidéo non aboutie pour "${nom}" (statut: ${resultatVideo.statut}), arrêt.`);
      return { statusCode: 202 };
    }
    await logJob(nom, 'video', 'done', { video_url: resultatVideo.video_url });

    // 4. LIVRAISON — seulement si un numéro de téléphone est disponible
    // (un client existant). Pour une URL Shopify libre sans client associé,
    // il n'y a personne à qui livrer : la vidéo reste consultable via son URL.
    if (client.phone_number) {
      await logJob(nom, 'delivery', 'pending');
      await logJob(nom, 'delivery', 'running');
      const livraisonOk = await livrerVideo(client, resultatVideo.video_url);

      if (!livraisonOk) {
        await logJob(nom, 'delivery', 'failed', { erreur: 'Envoi via WhatsApp échoué' });
        logger.error(`Livraison échouée pour "${nom}".`);
        return { statusCode: 202 };
      }
      await logJob(nom, 'delivery', 'done', { video_url: resultatVideo.video_url });
    }

    logger.info(`--- "${nom}" traité avec succès ---`);
    return { statusCode: 202 };
  } catch (err) {
    // Filet de sécurité : toute erreur imprévue est loggée, jamais de crash.
    logger.error(`Erreur inattendue lors du traitement de "${nom}" : ${err.message}`);
    return { statusCode: 202 };
  }
};
