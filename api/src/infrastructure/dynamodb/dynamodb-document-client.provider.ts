import { Logger, Provider } from '@nestjs/common';
import { DynamoDBClient, DynamoDBClientConfig } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import { AppConfig, loadAppConfig } from '../../app/app.config';

/**
 * Token de inyección del cliente documental. Se exporta también la clase
 * para que los adaptadores puedan tiparse contra el mismo símbolo público.
 */
export { DynamoDBDocumentClient };
export const DYNAMODB_DOCUMENT_CLIENT = DynamoDBDocumentClient;
export const DYNAMODB_CLIENT = Symbol('DYNAMODB_CLIENT');

const logger = new Logger('DynamoDBDocumentClientProvider');

/**
 * Crea el cliente documental sin resolver credenciales ni abrir conexiones.
 * Al omitir "credentials", el SDK utiliza su cadena estándar de proveedores
 * (variables de entorno, perfil compartido, SSO, rol de ejecución, etc.).
 */
export function createDynamoDBDocumentClient(
  config: AppConfig = loadAppConfig(),
): DynamoDBDocumentClient {
  const clientConfiguration: DynamoDBClientConfig = {
    region: config.awsRegion,
    maxAttempts: 3,
  };

  if (config.dynamodbEndpoint) {
    clientConfiguration.endpoint = config.dynamodbEndpoint;
  }

  const dynamoClient = new DynamoDBClient(clientConfiguration);
  const documentClient = DynamoDBDocumentClient.from(dynamoClient, {
    marshallOptions: {
      removeUndefinedValues: true,
      convertEmptyValues: false,
      convertClassInstanceToMap: true,
    },
    unmarshallOptions: {
      wrapNumbers: false,
    },
  });

  logger.log(
    `DynamoDB document client configured for region ${config.awsRegion}` +
      (config.dynamodbEndpoint ? ` using endpoint ${config.dynamodbEndpoint}.` : '.'),
  );

  return documentClient;
}

export const dynamoDBDocumentClientProvider: Provider = {
  provide: DYNAMODB_DOCUMENT_CLIENT,
  useFactory: () => createDynamoDBDocumentClient(),
};

export const dynamoDBClientProvider = dynamoDBDocumentClientProvider;
export const dynamodbDocumentClientProvider = dynamoDBDocumentClientProvider;
export const DYNAMODB_DOCUMENT_CLIENT_PROVIDER = dynamoDBDocumentClientProvider;
export const dynamoDBDocumentClientProviders: Provider[] = [dynamoDBDocumentClientProvider];