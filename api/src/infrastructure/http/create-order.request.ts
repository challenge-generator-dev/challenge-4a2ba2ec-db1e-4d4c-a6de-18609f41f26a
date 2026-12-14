import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayNotEmpty,
  IsArray,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsString,
  Length,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import {
  CreateOrderInput,
  OrderItemInput as DomainOrderItemInput,
} from '../../domain/orders/create-order-input.model';

export interface CreateOrderItemRequestInit {
  productName?: string;
  quantity?: number;
  unitPrice?: number;
}

export interface CreateOrderRequestInit {
  customerId?: string;
  items?: Array<CreateOrderItemRequestInit | CreateOrderItemRequest>;
  idempotencyKey?: string;
}

/**
 * Ítem de entrada. Se valida antes de que el caso de uso construya el modelo
 * de dominio; nunca representa directamente un registro de DynamoDB.
 */
export class CreateOrderItemRequest {
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  productName: string = '';

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100000)
  quantity: number = 1;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(1000000000)
  unitPrice: number = 0;

  constructor();
  constructor(data: CreateOrderItemRequestInit);
  constructor(productName: string, quantity: number, unitPrice: number);
  constructor(
    dataOrProductName: CreateOrderItemRequestInit | string = {},
    quantity?: number,
    unitPrice?: number,
  ) {
    if (typeof dataOrProductName === 'string') {
      this.productName = dataOrProductName;
      this.quantity = quantity ?? 1;
      this.unitPrice = unitPrice ?? 0;
      return;
    }

    this.productName = dataOrProductName.productName ?? '';
    this.quantity = dataOrProductName.quantity ?? 1;
    this.unitPrice = dataOrProductName.unitPrice ?? 0;
  }

  toDomainInput(): DomainOrderItemInput {
    return {
      productName: this.productName.trim(),
      quantity: this.quantity,
      unitPrice: this.unitPrice,
    };
  }

  toPrimitives(): DomainOrderItemInput {
    return this.toDomainInput();
  }
}

/**
 * Cuerpo aceptado por POST /orders. La clave de idempotencia viaja junto con
 * la orden para que los reintentos del formulario no generen duplicados.
 */
export class CreateOrderRequest {
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  customerId: string = '';

  @IsArray()
  @ArrayNotEmpty()
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemRequest)
  items: CreateOrderItemRequest[] = [];

  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @Length(8, 128)
  @Matches(/^[A-Za-z0-9._:-]+$/, {
    message:
      'idempotencyKey only accepts letters, numbers, dots, underscores, colons and hyphens.',
  })
  idempotencyKey: string = '';

  constructor();
  constructor(data: CreateOrderRequestInit);
  constructor(
    customerId: string,
    items: Array<CreateOrderItemRequestInit | CreateOrderItemRequest>,
    idempotencyKey: string,
  );
  constructor(
    dataOrCustomerId: CreateOrderRequestInit | string = {},
    items?: Array<CreateOrderItemRequestInit | CreateOrderItemRequest>,
    idempotencyKey?: string,
  ) {
    if (typeof dataOrCustomerId === 'string') {
      this.customerId = dataOrCustomerId;
      this.items = this.normalizeItems(items ?? []);
      this.idempotencyKey = idempotencyKey ?? '';
      return;
    }

    this.customerId = dataOrCustomerId.customerId ?? '';
    this.items = this.normalizeItems(dataOrCustomerId.items ?? []);
    this.idempotencyKey = dataOrCustomerId.idempotencyKey ?? '';
  }

  toDomainInput(): CreateOrderInput {
    return {
      customerId: this.customerId.trim(),
      items: this.items.map((item) => item.toDomainInput()),
      idempotencyKey: this.idempotencyKey.trim(),
    };
  }

  toPrimitives(): CreateOrderInput {
    return this.toDomainInput();
  }

  private normalizeItems(
    items: Array<CreateOrderItemRequestInit | CreateOrderItemRequest>,
  ): CreateOrderItemRequest[] {
    return items.map((item) =>
      item instanceof CreateOrderItemRequest
        ? item
        : new CreateOrderItemRequest(item),
    );
  }
}

export {
  CreateOrderItemRequest as CreateOrderItemDto,
  CreateOrderItemRequest as OrderItemInputRequest,
  CreateOrderItemRequest as OrderItemInputDto,
  CreateOrderItemRequest as OrderItemInput,
  CreateOrderRequest as CreateOrderRequestDto,
};

export default CreateOrderRequest;