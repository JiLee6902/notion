import * as winston from 'winston';
import * as DailyRotateFile from 'winston-daily-rotate-file';
import * as path from 'path';
import * as fs from 'fs';
import chalk from 'chalk';
import * as dayjs from 'dayjs';

export type LogLevel =
  | 'error'
  | 'warn'
  | 'info'
  | 'http'
  | 'verbose'
  | 'debug'
  | 'silly';

export interface LoggerConfig {
  level: LogLevel;
  console: boolean;
  file: boolean;
  colorize: boolean;
  logDir: string;
  maxFiles: string;
  maxSize: string;
}

/**
 * Determines the appropriate logger configuration based on the environment
 */
export function getLoggerConfig(): LoggerConfig {
  const isProd = process.env.NODE_ENV === 'production';

  return {
    level: isProd ? 'info' : 'debug',
    console: !isProd,
    file: true,
    colorize: !isProd,
    logDir: 'logs',
    maxFiles: '14d',
    maxSize: '20m',
  };
}

/**
 * Creates a configuration for the Winston logger
 */
export function createWinstonLoggerOptions(): winston.LoggerOptions {
  const config = getLoggerConfig();
  const logDir = path.resolve(process.cwd(), config.logDir);

  // Create logs directory if it doesn't exist
  if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir, { recursive: true });
  }

  const transports: winston.transport[] = [];

  // Configure console transport
  if (config.console) {
    transports.push(
      new winston.transports.Console({
        level: config.level,
        format: winston.format.combine(
          winston.format.timestamp(),
          winston.format.colorize({ all: config.colorize }),
          winston.format.printf(
            ({ timestamp, level, message, context, trace, ...meta }) => {
              const traceId = meta.traceId ? `[${meta.traceId}]` : '';
              const watchLabel = chalk.green('[WATCH]');
              const contextLabel = context ? chalk.yellow(`[${context}]`) : '';
              const traceLabel = traceId ? chalk.yellow(`${traceId}`) : '';

              let formattedTime = 'Invalid Timestamp';

              if (typeof timestamp === 'string' || timestamp instanceof Date) {
                try {
                  formattedTime = dayjs(new Date(timestamp)).format(
                    'HH:mm:ss DD/MM/YYYY',
                  );
                } catch (e) {
                  console.error('Error formatting timestamp:', e.message);
                }
              }
              return `${watchLabel} - ${formattedTime} ${level} ${contextLabel}${traceLabel}: ${message}${
                meta && Object.keys(meta).length
                  ? ' ' + JSON.stringify(meta)
                  : ''
              }${trace ? `\n${trace}` : ''}`;
            },
          ),
        ),
      }),
    );
  }

  // Configure file transport
  if (config.file) {
    const fileTransport = new DailyRotateFile({
      level: config.level,
      dirname: logDir,
      filename: '%DATE%-app.log',
      datePattern: 'YYYY-MM-DD',
      maxSize: config.maxSize,
      maxFiles: config.maxFiles,
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json(),
      ),
    });

    transports.push(fileTransport);

    // Add separate error log file
    const errorFileTransport = new DailyRotateFile({
      level: 'error',
      dirname: logDir,
      filename: '%DATE%-error.log',
      datePattern: 'YYYY-MM-DD',
      maxSize: config.maxSize,
      maxFiles: config.maxFiles,
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json(),
      ),
    });

    transports.push(errorFileTransport);
  }

  return {
    level: config.level,
    format: winston.format.combine(
      winston.format.timestamp(),
      winston.format.json(),
    ),
    // defaultMeta: { service: 'app' },
    transports,
  };
}
