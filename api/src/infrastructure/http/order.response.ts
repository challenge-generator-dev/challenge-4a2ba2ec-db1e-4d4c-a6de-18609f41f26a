export interface OrderItemResponseInit {
  productName?: string;
  quantity?: number;
  unitPrice?: number;
}

export interface OrderResponseInit {
  orderId?: string;
  customerId?: string;
  items?: Array<OrderItemResponseInit | OrderItemResponse>;
  total?: number;
  status?: string;
  version?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface OrderListResponseInit {
  orders?: Array<OrderResponseInit | OrderResponse>;
  nextToken?: string;
}

export interface ErrorResponseInit {
  code?: string;
  message?: string;
  details?: string[];
}

/**
 * Contratos de salida de la API. Se separan de las entidades de persistencia
 * para no exponer claves internas, atributos de DynamoDB ni idempotencia.
 */
export class OrderItemResponse {
  productName: string;
  quantity: number;
  unitPrice: number;

  constructor();
  constructor(data: OrderItemResponseInit);
  constructor(productName: string, quantity: number, unitPrice: number);
  constructor(
    dataOrProductName: OrderItemResponseInit | string = {},
    quantity?: number,
    unitPrice?: number,
  ) {
    if (typeof dataOrProductName === 'string') {
      this.productName = dataOrProductName;
      this.quantity = quantity ?? 0;
      this.unitPrice = unitPrice ?? 0;
      return;
    }

    this.productName = dataOrProductName.productName ?? '';
    this.quantity = dataOrProductName.quantity ?? 0;
    this.unitPrice = dataOrProductName.unitPrice ?? 0;
  }

  toPrimitives(): Required<OrderItemResponseInit> {
    return {
      productName: this.productName,
      quantity: this.quantity,
      unitPrice: this.unitPrice,
    };
  }
}

export class OrderResponse {
  orderId: string;
  customerId: string;
  items: OrderItemResponse[];
  total: number;
  status: string;
  version: number;
  createdAt: string;
  updatedAt: string;

  constructor();
  constructor(data: OrderResponseInit);
  constructor(
    orderId: string,
    customerId: string,
    items: Array<OrderItemResponseInit | OrderItemResponse>,
    total: number,
    status: string,
    version: number,
    createdAt: string,
    updatedAt: string,
  );
  constructor(
    dataOrOrderId: OrderResponseInit | string = {},
    customerId?: string,
    items?: Array<OrderItemResponseInit | OrderItemResponse>,
    total?: number,
    status?: string,
    version?: number,
    createdAt?: string,
    updatedAt?: string,
  ) {
    if (typeof dataOrOrderId === 'string') {
      this.orderId = dataOrOrderId;
      this.customerId = customerId ?? '';
      this.items = this.normalizeItems(items ?? []);
      this.total = total ?? 0;
      this.status = status ?? '';
      this.version = version ?? 1;
      this.createdAt = createdAt ?? '';
      this.updatedAt = updatedAt ?? '';
      return;
    }

    this.orderId = dataOrOrderId.orderId ?? '';
    this.customerId = dataOrOrderId.customerId ?? '';
    this.items = this.normalizeItems(dataOrOrderId.items ?? []);
    this.total = dataOrOrderId.total ?? 0;
    this.status = dataOrOrderId.status ?? '';
    this.version = dataOrOrderId.version ?? 1;
    this.createdAt = dataOrOrderId.createdAt ?? '';
    this.updatedAt = dataOrOrderId.updatedAt ?? '';
  }

  toPrimitives(): {
    orderId: string;
    customerId: string;
    items: Required<OrderItemResponseInit>[];
    total: number;
    status: string;
    version: number;
    createdAt: string;
    updatedAt: string;
  } {
    return {
      orderId: this.orderId,
      customerId: this.customerId,
      items: this.items.map((item) => item.toPrimitives()),
      total: this.total,
      status: this.status,
      version: this.version,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }

  private normalizeItems(
    items: Array<OrderItemResponseInit | OrderItemResponse>,
  ): OrderItemResponse[] {
    return items.map((item) =>
      item instanceof OrderItemResponse
        ? item
        : new OrderItemResponse(item),
    );
  }
}

export class OrderListResponse {
  orders: OrderResponse[];
  nextToken?: string;

  constructor();
  constructor(data: OrderListResponseInit);
  constructor(
    orders: Array<OrderResponseInit | OrderResponse>,
    nextToken?: string,
  );
  constructor(
    dataOrOrders:
      | OrderListResponseInit
      | Array<OrderResponseInit | OrderResponse> = {},
    nextToken?: string,
  ) {
    if (Array.isArray(dataOrOrders)) {
      this.orders = this.normalizeOrders(dataOrOrders);
      this.nextToken = nextToken;
      return;
    }

    this.orders = this.normalizeOrders(dataOrOrders.orders ?? []);
    this.nextToken = dataOrOrders.nextToken;
  }

  toPrimitives(): {
    orders: ReturnType<OrderResponse['toPrimitives']>[];
    nextToken?: string;
  } {
    const response: {
      orders: ReturnType<OrderResponse['toPrimitives']>[];
      nextToken?: string;
    } = {
      orders: this.orders.map((order) => order.toPrimitives()),
    };

    if (this.nextToken !== undefined) {
      response.nextToken = this.nextToken;
    }

    return response;
  }

  private normalizeOrders(
    orders: Array<OrderResponseInit | OrderResponse>,
  ): OrderResponse[] {
    return orders.map((order) =>
      order instanceof OrderResponse ? order : new OrderResponse(order),
    );
  }
}

export class ErrorResponse {
  code: string;
  message: string;
  details?: string[];

  constructor();
  constructor(data: ErrorResponseInit);
  constructor(code: string, message: string, details?: string[]);
  constructor(
    dataOrCode: ErrorResponseInit | string = {},
    message?: string,
    details?: string[],
  ) {
    if (typeof dataOrCode === 'string') {
      this.code = dataOrCode;
      this.message = message ?? '';
      this.details = details ? [...details] : undefined;
      return;
    }

    this.code = dataOrCode.code ?? '';
    this.message = dataOrCode.message ?? '';
    this.details = dataOrCode.details
      ? [...dataOrCode.details]
      : undefined;
  }

  toPrimitives(): { code: string; message: string; details?: string[] } {
    const response: { code: string; message: string; details?: string[] } = {
      code: this.code,
      message: this.message,
    };

    if (this.details !== undefined) {
      response.details = [...this.details];
    }

    return response;
  }
}

export {
  OrderItemResponse as OrderItemResponseDto,
  OrderResponse as OrderResponseDto,
  OrderListResponse as OrderListResponseDto,
  OrderListResponse as PaginatedOrdersResponse,
  ErrorResponse as ErrorResponseDto,
};

export default OrderResponse;