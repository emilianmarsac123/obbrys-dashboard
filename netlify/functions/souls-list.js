// GET /api/souls-list — renvoie tous les Souls pré-configurés (table `souls`).

const { soulsTable } = require('./_shared/airtableClient');
const logger = require('./_shared/logger');

exports.handler = async function () {
  try {
    const records = await soulsTable.select().all();
    const souls = records.map((r) => ({ id: r.id, ...r.fields }));

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(souls),
    };
  } catch (err) {
    logger.error(`souls-list : ${err.message}`);
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        error:
          'Impossible de récupérer les Souls depuis Airtable — vérifie que la table "souls" existe bien (champs : nom, soul_id, description).',
      }),
    };
  }
};
