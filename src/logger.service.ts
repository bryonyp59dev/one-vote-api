import winston from 'winston';

const logFormat = winston.format.printf(
  ({ level, message, label, timestamp }) => {
    return `${level.toUpperCase()} ${timestamp} ${label}: ${message}`;
  },
);

export const winstonLogger = winston.createLogger({
  format: winston.format.combine(
    winston.format.timestamp({ format: 'DD/MM/YYYY-HH:mm:ss:SSS' }),
    logFormat,
  ),
  transports: [new winston.transports.Console()],
});
