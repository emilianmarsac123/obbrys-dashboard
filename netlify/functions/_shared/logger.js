// Logger centralisé (winston), copié et adapté de obbrys-outil/utils/logger.js.
//
// Différence avec l'original : ce logger n'écrit JAMAIS de fichier sur le
// disque — uniquement la console. Deux raisons :
//   1. Le système de fichiers des Netlify Functions en production est en
//      lecture seule (sauf /tmp) — une tentative d'écriture fait planter la
//      fonction avec une erreur 502 ("ENOENT: no such file or directory,
//      mkdir '/var/logs'"), confirmé en test réel.
//   2. Netlify capture déjà toute la sortie console dans son interface de
//      logs (onglet "Functions" du site) — un fichier local n'apporterait
//      rien de plus, y compris en développement local avec `netlify dev`.

const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    winston.format.printf(({ timestamp, level, message, stack }) => {
      return `${timestamp} [${level.toUpperCase()}] ${stack || message}`;
    })
  ),
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(winston.format.colorize(), winston.format.simple()),
    }),
  ],
});

module.exports = logger;
