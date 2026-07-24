// Scrape les produits d'une boutique Shopify.
// Shopify expose un endpoint JSON public sur (presque) toutes les boutiques :
// https://<boutique>.com/products.json — pas besoin d'Apify pour ça.
// (APIFY_API_TOKEN reste dispo dans .env si on doit ajouter un fallback plus tard.)

const axios = require('axios');
const logger = require('./logger');
const { withRetry } = require('./retry');

// Enlève les balises HTML d'une description Shopify (souvent en HTML brut).
function stripHtml(html) {
  if (!html) return '';
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Construit l'URL products.json à partir de l'URL de la boutique fournie.
function buildProductsUrl(shopUrl) {
  const base = shopUrl.endsWith('/') ? shopUrl.slice(0, -1) : shopUrl;
  return `${base}/products.json?limit=50`;
}

/**
 * Scrape les produits d'une boutique Shopify.
 * @param {string} shopUrl - URL de la boutique (ex: https://maboutique.com)
 * @returns {Promise<Array>} liste de produits { nom, description, prix, image }
 */
async function scraperProduitsShopify(shopUrl) {
  const url = buildProductsUrl(shopUrl);

  try {
    const data = await withRetry(
      async () => {
        const res = await axios.get(url, {
          timeout: 15000,
          headers: {
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
            Accept: 'application/json',
          },
        });
        return res.data;
      },
      { retries: 2, delayMs: 2000, label: `Scrape Shopify (${shopUrl})` }
    );

    const produitsBruts = (data && data.products) || [];

    const produits = produitsBruts.map((p) => {
      const variantePrincipale = (p.variants && p.variants[0]) || {};
      const imagePrincipale = (p.images && p.images[0] && p.images[0].src) || null;

      return {
        nom: p.title || '',
        description: stripHtml(p.body_html),
        prix: variantePrincipale.price || null,
        image: imagePrincipale,
      };
    });

    logger.info(`Scrape Shopify OK (${shopUrl}) : ${produits.length} produits trouvés`);
    return produits;
  } catch (err) {
    // On ne crashe jamais : on log l'erreur et on renvoie une liste vide.
    logger.error(`Echec scrape Shopify (${shopUrl}) : ${err.message}`);
    return [];
  }
}

module.exports = { scraperProduitsShopify };
