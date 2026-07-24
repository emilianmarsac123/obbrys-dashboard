// Génère un script vidéo (hook / corps / cta) pour un produit, via l'API Anthropic.
//
// Copie adaptée de obbrys-outil/services/scriptGenerator.js : ajoute un 3e
// paramètre optionnel `demandeSpecifique` (texte libre du formulaire Nouvelle
// démo, ex: "insiste sur la promotion actuelle"), inséré dans le message
// utilisateur uniquement s'il est non vide. Tout le reste est inchangé.
//
// ⚠️ Le prompt système est inclus directement en constante ci-dessous (au lieu
// d'être lu depuis prompts/script_v1.txt via fs.readFileSync) : en testant en
// conditions réelles, le bundler de Netlify Functions ne préserve pas la
// structure de dossiers de _shared/ pour les Background Functions — le
// chemin __dirname pointe ailleurs une fois empaqueté, et la lecture de
// fichier échoue (ENOENT). Une constante en dur élimine ce risque.
const Anthropic = require('@anthropic-ai/sdk');
const logger = require('./logger');
const { withRetry } = require('./retry');

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `Tu es un copywriter expert en vidéos courtes e-commerce (type Reels/TikTok) pour le marché français.

Ta mission : à partir des informations d'un produit et de la marque fournies par l'utilisateur, écrire un script de vidéo courte en français, composé de 3 parties :
- "hook" : une phrase d'accroche de 12 mots maximum, percutante, qui capte l'attention dans la première seconde.
- "corps" : 2 à 3 phrases qui présentent le produit et donnent envie (bénéfices concrets, pas juste des caractéristiques).
- "cta" : une seule phrase d'appel à l'action claire (achat, découverte, etc.).

Règles impératives :
- Respecte strictement le ton de la marque fourni.
- N'utilise JAMAIS les mots ou expressions listés comme interdits par la marque.
- Adapte le registre au type de cible (ecommerce grand public / commerce premium / artisan).
- Reste crédible, jamais mensonger sur le produit.
- Pas d'emojis, pas de hashtags.

Format de réponse OBLIGATOIRE : réponds UNIQUEMENT avec un objet JSON valide, sans aucun texte avant ou après, au format exact :
{"hook": "...", "corps": "...", "cta": "..."}`;

// Extrait le premier objet JSON valide d'un texte (au cas où le modèle ajoute du texte autour).
function extraireJson(texte) {
  const match = texte.match(/\{[\s\S]*\}/);
  if (!match) throw new Error('Aucun JSON trouvé dans la réponse du modèle');
  const parsed = JSON.parse(match[0]);
  if (!parsed.hook || !parsed.corps || !parsed.cta) {
    throw new Error('JSON incomplet : hook/corps/cta manquant');
  }
  return parsed;
}

/**
 * Génère un script pour un produit donné.
 * @param {Object} client - infos client Airtable : { brand_name, ton_interdits, type_cible }
 * @param {Object} produit - produit scrapé : { nom, description, prix }
 * @param {string} [demandeSpecifique] - demande libre optionnelle du formulaire Nouvelle démo
 * @returns {Promise<{hook, corps, cta}|null>} null en cas d'échec après retries
 */
async function genererScript(client, produit, demandeSpecifique) {
  let userMessage = `Marque : ${client.brand_name || 'inconnue'}
Type de cible : ${client.type_cible || 'ecommerce'}
Ton et interdits de la marque : ${client.ton_interdits || 'aucun interdit spécifié'}

Produit à mettre en avant :
- Nom : ${produit.nom}
- Description : ${produit.description}
- Prix : ${produit.prix || 'non précisé'}`;

  if (demandeSpecifique && demandeSpecifique.trim()) {
    userMessage += `\n\nDemande spécifique du client à respecter pour cette vidéo : ${demandeSpecifique.trim()}`;
  }

  try {
    const script = await withRetry(
      async () => {
        const response = await anthropic.messages.create({
          model: 'claude-sonnet-4-5',
          max_tokens: 1024,
          system: SYSTEM_PROMPT,
          messages: [{ role: 'user', content: userMessage }],
        });

        const texte = response.content
          .filter((block) => block.type === 'text')
          .map((block) => block.text)
          .join('');

        return extraireJson(texte);
      },
      { retries: 2, delayMs: 1500, label: `Génération script (${produit.nom})` }
    );

    logger.info(`Script généré pour "${produit.nom}"`);
    return script;
  } catch (err) {
    logger.error(`Echec génération script pour "${produit.nom}" : ${err.message}`);
    return null;
  }
}

module.exports = { genererScript };
