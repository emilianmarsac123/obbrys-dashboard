// Point d'accès unique à la base Airtable, partagé par toutes les fonctions.
// Évite de répéter `new Airtable(...).base(...)` dans chaque fichier.

const Airtable = require('airtable');

const base = new Airtable({ apiKey: process.env.AIRTABLE_API_KEY }).base(
  process.env.AIRTABLE_BASE_ID
);

module.exports = {
  clientsTable: base('clients'),
  jobsTable: base('jobs'),
  soulsTable: base('souls'),
};
