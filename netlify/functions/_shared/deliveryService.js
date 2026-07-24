// Envoie la vidéo générée au client via l'API Meta WhatsApp Cloud, avec un
// message et 3 boutons interactifs (✅ je poste / 🔄 variante / 💬 demande).

const axios = require('axios');
const logger = require('./logger');
const { withRetry } = require('./retry');

const WHATSAPP_API_VERSION = 'v23.0';

// Garde uniquement les chiffres (format attendu par l'API WhatsApp : pas de "+", pas d'espaces).
function formaterNumero(numero) {
  return String(numero).replace(/[^0-9]/g, '');
}

/**
 * Envoie la vidéo + message + boutons au client via WhatsApp Cloud API.
 * @param {Object} client - infos client Airtable : { brand_name, phone_number }
 * @param {string} videoUrl - URL publique de la vidéo générée
 * @returns {Promise<boolean>} true si l'envoi a réussi, false sinon
 */
async function livrerVideo(client, videoUrl) {
  const phoneNumberId = process.env.META_PHONE_NUMBER_ID;
  const token = process.env.META_WHATSAPP_TOKEN;

  if (!phoneNumberId || !token) {
    logger.error('META_PHONE_NUMBER_ID ou META_WHATSAPP_TOKEN manquant dans .env — livraison annulée');
    return false;
  }

  if (!client.phone_number) {
    logger.error(`Pas de phone_number pour le client "${client.brand_name}" — livraison annulée`);
    return false;
  }

  const url = `https://graph.facebook.com/${WHATSAPP_API_VERSION}/${phoneNumberId}/messages`;

  const payload = {
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to: formaterNumero(client.phone_number),
    type: 'interactive',
    interactive: {
      type: 'button',
      header: {
        type: 'video',
        video: { link: videoUrl },
      },
      body: { text: 'Voici votre nouvelle vidéo ! Que voulez-vous faire ?' },
      action: {
        buttons: [
          { type: 'reply', reply: { id: 'poster', title: '✅ je poste' } },
          { type: 'reply', reply: { id: 'variante', title: '🔄 variante' } },
          { type: 'reply', reply: { id: 'demande', title: '💬 demande' } },
        ],
      },
    },
  };

  try {
    const response = await withRetry(
      () =>
        axios.post(url, payload, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          timeout: 15000,
        }),
      { retries: 2, delayMs: 1500, label: `Livraison WhatsApp (${client.brand_name})` }
    );

    // La réponse 200 confirme juste que Meta a accepté le message, pas qu'il a
    // été livré (ex: fenêtre de conversation fermée). L'ID permet de vérifier
    // le statut réel plus tard (dashboard Meta ou webhook de statut).
    const messageId = response.data && response.data.messages && response.data.messages[0]
      ? response.data.messages[0].id
      : null;
    logger.info(`Vidéo livrée à "${client.brand_name}" via WhatsApp — message id : ${messageId}`);
    return true;
  } catch (err) {
    const detail = err.response ? JSON.stringify(err.response.data) : err.message;
    logger.error(`Echec livraison WhatsApp pour "${client.brand_name}" : ${detail}`);
    return false;
  }
}

module.exports = { livrerVideo };
