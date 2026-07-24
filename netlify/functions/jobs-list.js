// GET /api/jobs-list?client=&statut=&periode=(semaine|mois|tout)
// Renvoie les jobs de la table `jobs`, du plus récent au plus ancien.

const { jobsTable } = require('./_shared/airtableClient');
const logger = require('./_shared/logger');

// Echappe les apostrophes pour éviter de casser la formule Airtable.
function echapper(valeur) {
  return String(valeur).replace(/'/g, "\\'");
}

function construireFormule({ client, statut, periode }) {
  const conditions = [];

  if (client) conditions.push(`{client} = '${echapper(client)}'`);
  if (statut) conditions.push(`{statut} = '${echapper(statut)}'`);

  if (periode === 'semaine') {
    conditions.push(`IS_AFTER({timestamp}, DATEADD(TODAY(), -7, 'days'))`);
  } else if (periode === 'mois') {
    conditions.push(`IS_SAME({timestamp}, TODAY(), 'month')`);
  }

  if (!conditions.length) return '';
  if (conditions.length === 1) return conditions[0];
  return `AND(${conditions.join(', ')})`;
}

exports.handler = async function (event) {
  try {
    const params = event.queryStringParameters || {};
    const formule = construireFormule(params);

    const records = await jobsTable
      .select({
        ...(formule ? { filterByFormula: formule } : {}),
        sort: [{ field: 'timestamp', direction: 'desc' }],
      })
      .all();

    const jobs = records.map((r) => ({ id: r.id, ...r.fields }));

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(jobs),
    };
  } catch (err) {
    logger.error(`jobs-list : ${err.message}`);
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Impossible de récupérer les jobs depuis Airtable' }),
    };
  }
};
