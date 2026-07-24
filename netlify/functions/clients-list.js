// GET /api/clients-list — renvoie tous les clients de la table `clients`.

const { clientsTable } = require('./_shared/airtableClient');
const logger = require('./_shared/logger');

exports.handler = async function () {
  try {
    const records = await clientsTable.select().all();
    const clients = records.map((r) => ({ id: r.id, ...r.fields }));

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(clients),
    };
  } catch (err) {
    logger.error(`clients-list : ${err.message}`);
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Impossible de récupérer les clients depuis Airtable' }),
    };
  }
};
