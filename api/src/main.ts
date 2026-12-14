import 'reflect-metadata';

import { Logger, ValidationPipe } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import type { AppConfig } from './app/app.config';
import { AppModule } from './app/app.module';
import { OrderExceptionFilter } from './infrastructure/http/order-exception.filter';

const DEFAULT_PORT = 3000;
const DEFAULT_REGION = 'us-east-1';
const DEFAULT_ORDERS_TABLE = 'orders';
const DEFAULT_CORS_ORIGIN = 'http://localhost:5173';
const DEFAULT_CACHE_TTL_SECONDS = 30;
const MAX_CACHE_TTL_SECONDS = 86_400;

function firstNonBlank(...values: Array<string | undefined>): string | undefined {
  for (const value of values) {
    if (typeof value === 'string' && value.trim().length > 0) {
      return value.trim();
    }
  }
  return undefined;
}

function readInteger(
  rawValue: string | undefined,
  fallback: number,
  minimum: number,
  maximum: number,
): number {
  if (rawValue === undefined || rawValue.trim().length === 0) {
    return fallback;
  }

  const parsed = Number(rawValue);
  if (!Number.isInteger(parsed) || parsed < minimum || parsed > maximum) {
    return fallback;
  }
  return parsed;
}

function readCorsOrigins(rawValue: string | undefined): string[] {
  if (rawValue === undefined || rawValue.trim().length === 0) {
    return [DEFAULT_CORS_ORIGIN];
  }

  const origins = rawValue
    .split(',')
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);

  return origins.length > 0 ? [...new Set(origins)] : [DEFAULT_CORS_ORIGIN];
}

function readEnvironmentConfig(env: NodeJS.ProcessEnv): AppConfig {
  const port = readInteger(
    firstNonBlank(env.PORT, env.APP_PORT),
    DEFAULT_PORT,
    1,
    65_535,
  );
  const awsRegion =
    firstNonBlank(env.AWS_REGION, env.AWS_DEFAULT_REGION) ?? DEFAULT_REGION;
  const ordersTableName =
    firstNonBlank(
      env.ORDERS_TABLE_NAME,
      env.DYNAMODB_TABLE_NAME,
      env.DYNAMODB_TABLE,
    ) ?? DEFAULT_ORDERS_TABLE;
  const dynamodbEndpoint = firstNonBlank(
    env.DYNAMODB_ENDPOINT,
    env.DYNAMODB_LOCAL_ENDPOINT,
  );
  const corsOrigins = readCorsOrigins(
    firstNonBlank(env.CORS_ORIGINS, env.CORS_ORIGIN),
  );
  const cacheTtlSeconds = readInteger(
    firstNonBlank(env.ORDER_CACHE_TTL_SECONDS, env.CACHE_TTL_SECONDS),
    DEFAULT_CACHE_TTL_SECONDS,
    1,
    MAX_CACHE_TTL_SECONDS,
  );

  return {
    port,
    awsRegion,
    region: awsRegion,
    ordersTableName,
    tableName: ordersTableName,
    dynamodbEndpoint,
    corsOrigins,
    corsOrigin: corsOrigins[0] ?? DEFAULT_CORS_ORIGIN,
    cacheTtlSeconds,
  };
}

function isAppConfig(value: unknown): value is AppConfig {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  const region = candidate.awsRegion ?? candidate.region;
  const tableName = candidate.ordersTableName ?? candidate.tableName;

  return (
    typeof candidate.port === 'number' &&
    Number.isInteger(candidate.port) &&
    candidate.port > 0 &&
    candidate.port <= 65_535 &&
    typeof region === 'string' &&
    region.trim().length > 0 &&
    typeof tableName === 'string' &&
    tableName.trim().length > 0 &&
    Array.isArray(candidate.corsOrigins) &&
    candidate.corsOrigins.every((origin) => typeof origin === 'string')
  );
}

function resolveAppConfig(app: INestApplication): AppConfig {
  const candidateTokens: Array<string | symbol> = [
    'APP_CONFIG',
    'AppConfig',
    'app.config',
    'appConfig',
  ];

  for (const token of candidateTokens) {
    try {
      const candidate = app.get<unknown>(token, { strict: false });
      if (isAppConfig(candidate)) {
        return candidate;
      }
    } catch {
      // La composición puede no registrar un token de configuración; el
      // entorno sigue siendo una fuente válida para el arranque local.
    }
  }

  return readEnvironmentConfig(process.env);
}

function configureCors(app: INestApplication, config: AppConfig): void {
  const allowsAnyOrigin = config.corsOrigins.includes('*');

  app.enableCors({
    origin: allowsAnyOrigin ? true : config.corsOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'Idempotency-Key',
      'X-Idempotency-Key',
    ],
    exposedHeaders: ['Location'],
    maxAge: 600,
  });
}

async function bootstrap(): Promise<void> {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule, {
    cors: false,
    bufferLogs: false,
  });
  const config = resolveAppConfig(app);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      stopAtFirstError: false,
      transformOptions: {
        enableImplicitConversion: true,
      },
      validationError: {
        target: false,
        value: false,
      },
    }),
  );
  app.useGlobalFilters(new OrderExceptionFilter());
  configureCors(app, config);
  app.enableShutdownHooks();

  await app.listen(config.port, '0.0.0.0');

  const baseUrl = await app.getUrl();
  logger.log('Orders API listening on ' + baseUrl);
  logger.log(
    'DynamoDB persistence configured for table ' +
      config.ordersTableName +
      ' in region ' +
      config.awsRegion,
  );
}

bootstrap().catch((error: unknown) => {
  const detail =
    error instanceof Error
      ? (error.stack ?? error.message)
      : String(error);

  new Logger('Bootstrap').error('Orders API failed to start: ' + detail);
  process.exitCode = 1;
});