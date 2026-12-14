import { Logger } from '@nestjs/common';

export const APP_CONFIG = Symbol('APP_CONFIG');
export const APP_CONFIG_TOKEN = APP_CONFIG;

export const DEFAULT_HTTP_PORT = 3000;
export const DEFAULT_AWS_REGION = 'us-east-1';
export const DEFAULT_ORDERS_TABLE = 'Orders';
export const DEFAULT_CORS_ORIGIN = 'http://localhost:5173';
export const DEFAULT_CACHE_TTL_SECONDS = 60;

export interface AppConfig {
  readonly port: number;
  readonly awsRegion: string;
  readonly region: string;
  readonly ordersTableName: string;
  readonly tableName: string;
  readonly dynamodbEndpoint?: string;
  readonly corsOrigins: string[];
  readonly corsOrigin: string;
  readonly cacheTtlSeconds: number;
}

const logger = new Logger('AppConfig');

/**
 * Construye la configuración sin efectos externos ni validaciones que impidan
 * iniciar el proceso. Los valores ausentes usan defaults locales; un valor
 * explícitamente inválido se reemplaza por su default y queda registrado.
 */
export function loadAppConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const port = readInteger(env, ['PORT', 'HTTP_PORT'], DEFAULT_HTTP_PORT, 1, 65535);
  const awsRegion = readText(env, ['AWS_REGION', 'AWS_DEFAULT_REGION'], DEFAULT_AWS_REGION);
  const ordersTableName = readTableName(
    readText(
      env,
      ['ORDERS_TABLE_NAME', 'DYNAMODB_TABLE_NAME', 'DYNAMODB_TABLE'],
      DEFAULT_ORDERS_TABLE,
    ),
  );
  const dynamodbEndpoint = readEndpoint(
    firstValue(env, ['DYNAMODB_ENDPOINT', 'DYNAMODB_LOCAL_ENDPOINT']),
  );
  const corsOrigins = readCorsOrigins(firstValue(env, ['CORS_ORIGINS', 'CORS_ORIGIN']));
  const cacheTtlSeconds = readInteger(
    env,
    ['CACHE_TTL_SECONDS', 'CACHE_TTL'],
    DEFAULT_CACHE_TTL_SECONDS,
    1,
    86400,
  );

  return Object.freeze({
    port,
    awsRegion,
    region: awsRegion,
    ordersTableName,
    tableName: ordersTableName,
    dynamodbEndpoint,
    corsOrigins,
    corsOrigin: corsOrigins.join(','),
    cacheTtlSeconds,
  });
}

/**
 * Configuración de la aplicación resuelta desde el entorno en el momento de
 * la carga. Alias público usado por el módulo raíz.
 */
export const appConfiguration: AppConfig = loadAppConfig();

export function validateAppConfig(config: AppConfig): AppConfig {
  return Object.freeze({
    ...config,
    port: Number.isInteger(config.port) && config.port > 0 ? config.port : DEFAULT_HTTP_PORT,
    awsRegion: config.awsRegion?.trim() || DEFAULT_AWS_REGION,
    region: config.region?.trim() || config.awsRegion?.trim() || DEFAULT_AWS_REGION,
    ordersTableName: readTableName(config.ordersTableName),
    tableName: readTableName(config.tableName || config.ordersTableName),
    corsOrigins: config.corsOrigins?.length ? [...config.corsOrigins] : [DEFAULT_CORS_ORIGIN],
    corsOrigin: config.corsOrigin?.trim() || DEFAULT_CORS_ORIGIN,
    cacheTtlSeconds:
      Number.isInteger(config.cacheTtlSeconds) && config.cacheTtlSeconds > 0
        ? config.cacheTtlSeconds
        : DEFAULT_CACHE_TTL_SECONDS,
  });
}

export const configuration = loadAppConfig;
export const appConfig = loadAppConfig;
export const readAppConfig = loadAppConfig;

export default loadAppConfig;

function firstValue(env: NodeJS.ProcessEnv, names: readonly string[]): string | undefined {
  for (const name of names) {
    const value = env[name];
    if (value !== undefined && value.trim() !== '') {
      return value.trim();
    }
  }
  return undefined;
}

function readText(
  env: NodeJS.ProcessEnv,
  names: readonly string[],
  fallback: string,
): string {
  return firstValue(env, names) ?? fallback;
}

function readInteger(
  env: NodeJS.ProcessEnv,
  names: readonly string[],
  fallback: number,
  minimum: number,
  maximum: number,
): number {
  const raw = firstValue(env, names);
  if (raw === undefined) {
    return fallback;
  }

  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed < minimum || parsed > maximum) {
    logger.warn(`${names[0]} has an invalid value; using default ${fallback}.`);
    return fallback;
  }
  return parsed;
}

function readTableName(value: string): string {
  const candidate = value?.trim();
  if (candidate && /^[A-Za-z0-9_.-]{3,255}$/.test(candidate)) {
    return candidate;
  }
  if (candidate) {
    logger.warn(`Invalid DynamoDB table name; using default ${DEFAULT_ORDERS_TABLE}.`);
  }
  return DEFAULT_ORDERS_TABLE;
}

function readEndpoint(value: string | undefined): string | undefined {
  if (!value) {
    return undefined;
  }

  try {
    const url = new URL(value);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      throw new Error('Unsupported protocol');
    }
    return value.replace(/\/+$/, '');
  } catch {
    logger.warn('DYNAMODB_ENDPOINT is not a valid HTTP URL; the AWS default endpoint will be used.');
    return undefined;
  }
}

function readCorsOrigins(value: string | undefined): string[] {
  if (!value) {
    return [DEFAULT_CORS_ORIGIN];
  }

  const origins = value
    .split(',')
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);

  return origins.length > 0 ? [...new Set(origins)] : [DEFAULT_CORS_ORIGIN];
}