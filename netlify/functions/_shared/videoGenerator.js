// Génère une vidéo de marque via le SDK officiel Higgsfield (@higgsfield/client).
//
// Il n'existe pas d'endpoint "texte → vidéo" direct utilisant un Soul (identité de
// marque). On enchaîne donc deux étapes :
//   1. /v1/text2image/soul  → génère une image on-brand à partir du script et du
//      soul_id du client (custom_reference_id)
//   2. /v1/image2video/dop  → anime cette image en vidéo courte
//
// ⚠️ IMPORTANT — pourquoi le client v1 (marqué "déprécié" dans le README) plutôt
// que le client v2 "recommandé" : en testant en conditions réelles, le client v2
// (`subscribe()`) s'est avéré buggé de deux façons vérifiées empiriquement :
//   1. Il envoie les champs à plat alors que l'API attend `{"params": {...}}`
//      (sans quoi elle renvoie une ValidationError "body.params: Field required").
//   2. Son polling automatique attend un champ `request_id` dans la réponse, qui
//      n'existe pas pour ces endpoints (la réponse réelle est de forme
//      `{id, jobs: [{id, status, results}]}`) — le polling ne se déclenche donc
//      jamais et la fonction retourne immédiatement le statut "queued".
// Le client v1 (`HiggsfieldClient.generate()`) gère correctement le wrapping des
// paramètres ET le polling (`GET /v1/job-sets/{id}`) pour ce même format de
// réponse — comportement confirmé par des appels de test réels. Le SDK gère le
// polling en interne (pollInterval/maxPollTime réglés sur nos besoins d'origine :
// vérifier toutes les 60s, timeout dur à 15 minutes) — plus besoin de
// pollingService.js séparé.

const { HiggsfieldClient } = require('@higgsfield/client');
const logger = require('./logger');
const { withRetry } = require('./retry');

const higgsfieldClient = new HiggsfieldClient({
  apiKey: process.env.HIGGSFIELD_API_KEY,
  apiSecret: process.env.HIGGSFIELD_API_SECRET,
  pollInterval: 60 * 1000, // vérifie toutes les 60 secondes
  maxPollTime: 15 * 60 * 1000, // timeout dur à 15 minutes
});

/**
 * Génère une vidéo de marque à partir d'un script, via le soul_id du client.
 * @param {Object} client - infos client Airtable : { brand_name, higgsfield_soul_id }
 * @param {Object} script - script généré : { hook, corps, cta }
 * @returns {Promise<{statut: 'done'|'failed'|'timeout', video_url?: string, erreur?: string}>}
 */
async function genererVideo(client, script) {
  const nom = client.brand_name || 'client inconnu';

  if (!client.higgsfield_soul_id) {
    logger.error(`Pas de higgsfield_soul_id pour "${nom}" — génération vidéo annulée`);
    return { statut: 'failed', erreur: 'higgsfield_soul_id manquant' };
  }

  try {
    // Etape 1 : image de marque (Soul) à partir du script
    const imagePrompt = `${script.hook}. ${script.corps}`.slice(0, 1000);

    const imageJobSet = await withRetry(
      () =>
        higgsfieldClient.generate('/v1/text2image/soul', {
          prompt: imagePrompt,
          width_and_height: '1152x2048', // format portrait, adapté aux vidéos courtes (reel/story)
          quality: '1080p',
          batch_size: 1,
          custom_reference_id: client.higgsfield_soul_id,
        }),
      { retries: 2, delayMs: 3000, label: `Génération image Higgsfield (${nom})` }
    );

    if (!imageJobSet.isCompleted || !imageJobSet.jobs[0]?.results?.raw?.url) {
      const statutImage = imageJobSet.jobs[0]?.status;
      logger.error(`Image Higgsfield non générée pour "${nom}" (statut : ${statutImage})`);
      return { statut: 'failed', erreur: `Image non générée (statut Higgsfield : ${statutImage})` };
    }

    const imageUrl = imageJobSet.jobs[0].results.raw.url;
    logger.info(`Image de marque générée pour "${nom}"`);

    // Etape 2 : animation de l'image en vidéo
    const videoJobSet = await withRetry(
      () =>
        higgsfieldClient.generate('/v1/image2video/dop', {
          model: 'dop-lite', // modèle économique
          prompt: script.hook,
          input_images: [{ type: 'image_url', image_url: imageUrl }],
        }),
      { retries: 2, delayMs: 3000, label: `Génération vidéo Higgsfield (${nom})` }
    );

    if (!videoJobSet.isCompleted || !videoJobSet.jobs[0]?.results?.raw?.url) {
      const statutVideo = videoJobSet.jobs[0]?.status;
      logger.error(`Vidéo Higgsfield non générée pour "${nom}" (statut : ${statutVideo})`);
      return { statut: 'failed', erreur: `Vidéo non générée (statut Higgsfield : ${statutVideo})` };
    }

    logger.info(`Vidéo Higgsfield générée pour "${nom}"`);
    return { statut: 'done', video_url: videoJobSet.jobs[0].results.raw.url };
  } catch (err) {
    const estTimeout = err.name === 'TimeoutError';
    logger.error(`Erreur génération vidéo Higgsfield pour "${nom}" : ${err.message}`);
    return { statut: estTimeout ? 'timeout' : 'failed', erreur: err.message };
  }
}

module.exports = { genererVideo };
