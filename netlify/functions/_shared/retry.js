// Helper générique pour réessayer un appel externe (API, réseau, etc.)
// Utilisé par tous les services qui parlent à Apify, Anthropic, Higgsfield, Airtable.

const logger = require('./logger');

/**
 * Exécute fn() et réessaie en cas d'erreur.
 * @param {Function} fn - fonction async à exécuter
 * @param {Object} options
 * @param {number} options.retries - nombre de tentatives supplémentaires après le premier essai (défaut 2)
 * @param {number} options.delayMs - délai entre les tentatives en ms (défaut 1000)
 * @param {string} options.label - nom lisible pour les logs (ex: "Apify scrape")
 */
async function withRetry(fn, { retries = 2, delayMs = 1000, label = 'appel externe' } = {}) {
  let lastError;

  for (let attempt = 1; attempt <= retries + 1; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      logger.warn(`${label} : échec tentative ${attempt}/${retries + 1} — ${err.message}`);

      if (attempt <= retries) {
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }
  }

  throw lastError;
}

module.exports = { withRetry };
