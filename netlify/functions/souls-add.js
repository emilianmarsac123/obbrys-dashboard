// POST /api/souls-add — crée un nouveau Soul dans la table `souls`.
// Body attendu : { nom, soul_id, description }

const { soulsTable } = require('./_shared/airtableClient');
const logger = require('./_shared/logger');

exports.handler = async function (event) {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Méthode non autorisée' }) };
  }

  let body;
  try {
    body = JSON.parse(event.body || '{}');
  } catch {
    return { statusCode: 400, body: JSON.stringify({ error: 'Corps de requête JSON invalide' }) };
  }

  const { nom, soul_id, description } = body;

  if (!nom || !soul_id) {
    return {
      statusCode: 400,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Le nom et le soul_id sont obligatoires' }),
    };
  }

  try {
    const records = await soulsTable.create([
      { fields: { nom, soul_id, description: description || '' } },
    ]);
    const record = records[0];

    return {
      statusCode: 201,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: record.id, ...record.fields }),
    };
  } catch (err) {
    logger.error(`souls-add : ${err.message}`);
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: "Impossible d'ajouter ce Soul dans Airtable" }),
    };
  }
};
