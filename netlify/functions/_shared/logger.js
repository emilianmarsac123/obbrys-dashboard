// Logger centralisé (winston), copié et adapté de obbrys-outil/utils/logger.js.
//
// Différence avec l'original : en environnement Netlify (fonctions
// serverless), on n'écrit PAS de fichiers de logs — le système de fichiers
// des fonctions est éphémère (recréé à chaque invocation) et Netlify capture
// déjà la sortie console dans son interface de logs. On garde donc
// uniquement le transport Console, activé dès que la variable d'environnement
// NETLIFY est présente (posée automatiquement par Netlify, en local via
// `netlify dev` comme en production).

const winston = require('winston');
const path = require('path');

const enSurNetlify = Boolean(process.env.NETLIFY);

const transports = [
  new winston.transports.Console({
    format: winston.format.combine(winston.format.colorize(), winston.format.simple()),
  }),
];

if (!enSurNetlify) {
  transports.push(
    new winston.transports.File({
      filename: path.join(__dirname, '..', '..', '..', 'logs', 'error.log'),
      level: 'error',
    }),
    new winston.transports.File({
      filename: path.join(__dirname, '..', '..', '..', 'logs', 'combined.log'),
    })
  );
}

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    winston.format.printf(({ timestamp, level, message, stack }) => {
      return `${timestamp} [${level.toUpperCase()}] ${stack || message}`;
    })
  ),
  transports,
});

module.exports = logger;
