import { Transform, Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
  Min,
} from 'class-validator';
import { UpdateOrderInput } from '../../domain/orders/update-order-input.model';

export interface UpdateOrderRequestInit {
  status?: string;
  expectedVersion?: number;
}

/**
 * Cuerpo de PUT /orders/{orderId}. La versión esperada permite que el caso de
 * uso rechace actualizaciones concurrentes antes de intentar la escritura.
 */
export class UpdateOrderRequest {
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toUpperCase() : value,
  )
  @IsString()
  @IsNotEmpty()
  @MaxLength(40)
  @Matches(/^[A-Z][A-Z0-9_]*$/, {
    message:
      'status must contain only uppercase letters, numbers and underscores.',
  })
  status: string = '';

  @Type(() => Number)
  @IsInt()
  @Min(1)
  expectedVersion: number = 1;

  constructor();
  constructor(data: UpdateOrderRequestInit);
  constructor(status: string, expectedVersion: number);
  constructor(
    dataOrStatus: UpdateOrderRequestInit | string = {},
    expectedVersion?: number,
  ) {
    if (typeof dataOrStatus === 'string') {
      this.status = dataOrStatus;
      this.expectedVersion = expectedVersion ?? 1;
      return;
    }

    this.status = dataOrStatus.status ?? '';
    this.expectedVersion = dataOrStatus.expectedVersion ?? 1;
  }

  toDomainInput(orderId?: string): UpdateOrderInput {
    const input: UpdateOrderInput = {
      status: this.status.trim().toUpperCase(),
      expectedVersion: this.expectedVersion,
    };

    return orderId === undefined ? input : { ...input, orderId };
  }

  toPrimitives(orderId?: string): UpdateOrderInput {
    return this.toDomainInput(orderId);
  }
}

export {
  UpdateOrderRequest as UpdateOrderRequestDto,
  UpdateOrderRequest as UpdateOrderInputRequest,
  UpdateOrderRequest as UpdateOrderInputDto,
};

export default UpdateOrderRequest;