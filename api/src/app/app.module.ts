import { Module, type Provider } from '@nestjs/common';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient as AwsDynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import { OrderDeletionService } from '../application/orders/order-deletion.service';
import { OrderListService } from '../application/orders/order-list.service';
import { OrderQueryService } from '../application/orders/order-query.service';
import { OrderReadCache } from '../application/orders/order-read-cache';
import { OrderUpdateService } from '../application/orders/order-update.service';
import { CreateOrderService } from '../application/orders/create-order.service';
import type { CachePort } from '../application/ports/cache.port';
import type { Clock } from '../application/ports/clock.port';
import type { IdGenerator } from '../application/ports/id-generator.port';
import type { OrderCreationPort } from '../application/ports/order-creation.port';
import type { OrderDeletionPort } from '../application/ports/order-deletion.port';
import type { OrderListPort } from '../application/ports/order-list.port';
import type { OrderReadPort } from '../application/ports/order-read.port';
import type { OrderUpdatePort } from '../application/ports/order-update.port';
import { InMemoryCacheAdapter } from '../infrastructure/cache/in-memory-cache.adapter';
import { DynamoOrderCreationAdapter } from '../infrastructure/dynamodb/dynamo-order-creation.adapter';
import { DynamoOrderDeletionAdapter } from '../infrastructure/dynamodb/dynamo-order-deletion.adapter';
import { DynamoOrderListAdapter } from '../infrastructure/dynamodb/dynamo-order-list.adapter';
import { DynamoOrderReadUpdateAdapter } from '../infrastructure/dynamodb/dynamo-order-read-update.adapter';
import { DynamoDBDocumentClient } from '../infrastructure/dynamodb/dynamodb-document-client.provider';
import { OrderItemMapper } from '../infrastructure/dynamodb/order-item.mapper';
import { OrderExceptionFilter } from '../infrastructure/http/order-exception.filter';
import { OrderHttpMapper } from '../infrastructure/http/order-http.mapper';
import { OrdersController } from '../infrastructure/http/orders.controller';
import { SystemClock } from '../shared/system-clock';
import { UuidIdGenerator } from '../shared/uuid-id-generator';
import { appConfiguration } from './app.config';

const ORDER_CREATION_PORT = 'ORDER_CREATION_PORT';
const ORDER_READ_PORT = 'ORDER_READ_PORT';
const ORDER_UPDATE_PORT = 'ORDER_UPDATE_PORT';
const ORDER_DELETION_PORT = 'ORDER_DELETION_PORT';
const ORDER_LIST_PORT = 'ORDER_LIST_PORT';
const ORDER_QUERY_READ_PORT = 'ORDER_QUERY_READ_PORT';
const CACHE_PORT = 'CACHE_PORT';
const CLOCK_TOKEN = 'CLOCK_TOKEN';
const ID_GENERATOR_TOKEN = 'ID_GENERATOR_TOKEN';

/**
 * Cliente de DynamoDB. La configuración se lee de forma tolerante: el cliente
 * se construye con valores por defecto locales y no falla al arrancar.
 */
const providers: Provider[] = [
  {
    provide: DynamoDBDocumentClient,
    useFactory: () => {
      const region = process.env.AWS_REGION ?? process.env.AWS_DEFAULT_REGION ?? 'us-east-1';
      const endpoint = process.env.DYNAMODB_ENDPOINT;
      const baseClient = new DynamoDBClient(endpoint ? { region, endpoint } : { region });
      return AwsDynamoDBDocumentClient.from(baseClient, {
        marshallOptions: { removeUndefinedValues: true },
      }) as unknown as DynamoDBDocumentClient;
    },
  },
  {
    provide: OrderItemMapper,
    useFactory: () => new OrderItemMapper(),
  },
  {
    provide: DynamoOrderCreationAdapter,
    useFactory: (documentClient: DynamoDBDocumentClient) =>
      new DynamoOrderCreationAdapter(documentClient),
    inject: [DynamoDBDocumentClient],
  },
  {
    provide: DynamoOrderReadUpdateAdapter,
    useFactory: (documentClient: DynamoDBDocumentClient, itemMapper: OrderItemMapper) =>
      new DynamoOrderReadUpdateAdapter(documentClient, itemMapper),
    inject: [DynamoDBDocumentClient, OrderItemMapper],
  },
  {
    provide: DynamoOrderDeletionAdapter,
    useFactory: (documentClient: DynamoDBDocumentClient) =>
      new DynamoOrderDeletionAdapter(documentClient),
    inject: [DynamoDBDocumentClient],
  },
  {
    provide: DynamoOrderListAdapter,
    useFactory: (documentClient: DynamoDBDocumentClient) =>
      new DynamoOrderListAdapter(documentClient),
    inject: [DynamoDBDocumentClient],
  },
  { provide: ORDER_CREATION_PORT, useExisting: DynamoOrderCreationAdapter },
  { provide: ORDER_READ_PORT, useExisting: DynamoOrderReadUpdateAdapter },
  { provide: ORDER_UPDATE_PORT, useExisting: DynamoOrderReadUpdateAdapter },
  { provide: ORDER_DELETION_PORT, useExisting: DynamoOrderDeletionAdapter },
  { provide: ORDER_LIST_PORT, useExisting: DynamoOrderListAdapter },
  {
    provide: CACHE_PORT,
    useFactory: () =>
      new InMemoryCacheAdapter({
        defaultTtlSeconds: appConfiguration.cacheTtlSeconds,
      }) as unknown as CachePort,
  },
  { provide: CLOCK_TOKEN, useFactory: (): Clock => new SystemClock() },
  { provide: ID_GENERATOR_TOKEN, useFactory: (): IdGenerator => new UuidIdGenerator() },
  {
    provide: OrderReadCache,
    useFactory: (readPort: OrderReadPort, cachePort: CachePort) =>
      new OrderReadCache(readPort, cachePort, {
        ttlSeconds: appConfiguration.cacheTtlSeconds,
      }),
    inject: [ORDER_READ_PORT, CACHE_PORT],
  },
  {
    provide: ORDER_QUERY_READ_PORT,
    useFactory: (readCache: OrderReadCache): OrderReadPort => readCache,
    inject: [OrderReadCache],
  },
  {
    provide: CreateOrderService,
    useFactory: (creationPort: OrderCreationPort, idGenerator: IdGenerator, clock: Clock) =>
      new CreateOrderService(creationPort, idGenerator, clock),
    inject: [ORDER_CREATION_PORT, ID_GENERATOR_TOKEN, CLOCK_TOKEN],
  },
  {
    provide: OrderQueryService,
    useFactory: (readPort: OrderReadPort) => new OrderQueryService(readPort),
    inject: [ORDER_QUERY_READ_PORT],
  },
  {
    provide: OrderUpdateService,
    useFactory: (readPort: OrderReadPort, updatePort: OrderUpdatePort) =>
      new OrderUpdateService(readPort, updatePort),
    inject: [ORDER_READ_PORT, ORDER_UPDATE_PORT],
  },
  {
    provide: OrderDeletionService,
    useFactory: (readPort: OrderReadPort, deletionPort: OrderDeletionPort) =>
      new OrderDeletionService(readPort, deletionPort),
    inject: [ORDER_READ_PORT, ORDER_DELETION_PORT],
  },
  {
    provide: OrderListService,
    useFactory: (listPort: OrderListPort) => new OrderListService(listPort),
    inject: [ORDER_LIST_PORT],
  },
  OrderHttpMapper,
  OrderExceptionFilter,
];

@Module({
  controllers: [OrdersController],
  providers,
  exports: [
    CreateOrderService,
    OrderQueryService,
    OrderUpdateService,
    OrderDeletionService,
    OrderListService,
    OrderReadCache,
  ],
})
export class AppModule {}