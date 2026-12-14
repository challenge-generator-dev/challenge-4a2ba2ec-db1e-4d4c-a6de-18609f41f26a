export interface ApiConfig {
  readonly baseUrl: string;
}

export interface ApiEnvironment {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_API_URL?: string;
}

export const DEFAULT_API_BASE_URL = 'http://localhost:3000';

const SUPPORTED_PROTOCOLS: readonly string[] = ['http:', 'https:'];

function readConfiguredBaseUrl(env: ApiEnvironment): string {
  const configured = env.VITE_API_BASE_URL ?? env.VITE_API_URL;

  if (typeof configured !== 'string' || configured.trim().length === 0) {
    return DEFAULT_API_BASE_URL;
  }

  return configured.trim();
}

export function normalizeApiBaseUrl(rawBaseUrl: string): string {
  const candidate = rawBaseUrl.trim().replace(/\/+$/, '');
  let parsed: URL;

  try {
    parsed = new URL(candidate);
  } catch {
    throw new Error(
      `La URL base del API no es válida: "${rawBaseUrl}". Usa una URL absoluta, por ejemplo http://localhost:3000.`,
    );
  }

  if (!SUPPORTED_PROTOCOLS.includes(parsed.protocol)) {
    throw new Error('La URL base del API debe usar el protocolo HTTP o HTTPS.');
  }

  if (parsed.username.length > 0 || parsed.password.length > 0) {
    throw new Error('La URL base del API no puede incluir credenciales.');
  }

  if (parsed.search.length > 0 || parsed.hash.length > 0) {
    throw new Error('La URL base del API no puede incluir query string ni fragmento.');
  }

  return candidate;
}

export function resolveApiBaseUrl(env: ApiEnvironment = import.meta.env): string {
  return normalizeApiBaseUrl(readConfiguredBaseUrl(env));
}

export function loadApiConfig(env: ApiEnvironment = import.meta.env): ApiConfig {
  return { baseUrl: resolveApiBaseUrl(env) };
}