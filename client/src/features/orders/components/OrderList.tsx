import type { Order } from '../model/order';

export type OrderListLoadState = 'idle' | 'loading' | 'success' | 'error';

export interface OrderListProps {
  orders: readonly Order[];
  loadState?: OrderListLoadState;
  errorMessage?: string | null;
  selectedOrderId?: string | null;
  onSelectOrder?: (orderId: string) => void;
  onRefresh?: () => void;
  lastSyncLabel?: string | null;
  emptyMessage?: string;
}

const STATUS_LABELS: Record<string, string> = {
  PENDING: 'Pendiente',
  CONFIRMED: 'Confirmada',
  PREPARING: 'En preparación',
  SHIPPED: 'Enviada',
  DELIVERED: 'Entregada',
  CANCELLED: 'Cancelada',
};

export function describeOrderStatus(status: string): string {
  return STATUS_LABELS[status] ?? status;
}

export function formatAmount(value: number): string {
  if (!Number.isFinite(value)) {
    return '0,00';
  }

  return new Intl.NumberFormat('es-CO', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatDateTime(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat('es-CO', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

function countUnits(order: Order): number {
  return order.items.reduce((total, item) => total + item.quantity, 0);
}

export function OrderList({
  orders,
  loadState = 'idle',
  errorMessage = null,
  selectedOrderId = null,
  onSelectOrder,
  onRefresh,
  lastSyncLabel = null,
  emptyMessage = 'Todavía no hay órdenes registradas. Crea la primera desde el formulario.',
}: OrderListProps) {
  const isLoading = loadState === 'loading';
  const hasError = loadState === 'error' && Boolean(errorMessage);
  const canSelect = typeof onSelectOrder === 'function';

  return (
    <section className="order-list" aria-labelledby="order-list-heading">
      <div className="order-list__header">
        <h2 id="order-list-heading">Órdenes registradas</h2>
        {onRefresh ? (
          <button
            type="button"
            className="order-list__refresh"
            onClick={onRefresh}
            disabled={isLoading}
          >
            {isLoading ? 'Actualizando…' : 'Refrescar listado'}
          </button>
        ) : null}
      </div>

      {lastSyncLabel ? (
        <p className="order-list__sync" role="status" aria-live="polite">
          Última sincronización: {lastSyncLabel}
        </p>
      ) : null}

      {hasError ? (
        <div className="order-list__error" role="alert">
          <p>{errorMessage}</p>
          {onRefresh ? (
            <button type="button" onClick={onRefresh}>
              Reintentar carga
            </button>
          ) : null}
        </div>
      ) : null}

      {isLoading && orders.length === 0 ? (
        <p className="order-list__loading" role="status" aria-live="polite">
          Cargando órdenes…
        </p>
      ) : null}

      {!isLoading && !hasError && orders.length === 0 ? (
        <p className="order-list__empty">{emptyMessage}</p>
      ) : null}

      {orders.length > 0 ? (
        <div className="order-list__table-wrapper">
          <table className="order-list__table" aria-busy={isLoading}>
            <caption>
              {orders.length === 1
                ? '1 orden en la vista actual'
                : `${orders.length} órdenes en la vista actual`}
            </caption>
            <thead>
              <tr>
                <th scope="col">Orden</th>
                <th scope="col">Cliente</th>
                <th scope="col">Productos</th>
                <th scope="col">Unidades</th>
                <th scope="col">Total</th>
                <th scope="col">Estado</th>
                <th scope="col">Versión</th>
                <th scope="col">Actualizada</th>
                {canSelect ? <th scope="col">Acciones</th> : null}
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => {
                const isSelected = order.orderId === selectedOrderId;

                return (
                  <tr
                    key={order.orderId}
                    className={
                      isSelected
                        ? 'order-list__row order-list__row--selected'
                        : 'order-list__row'
                    }
                    data-selected={isSelected ? 'true' : 'false'}
                  >
                    <td>
                      <code>{order.orderId}</code>
                    </td>
                    <td>{order.customerId}</td>
                    <td>{order.items.length}</td>
                    <td>{countUnits(order)}</td>
                    <td>{formatAmount(order.total)}</td>
                    <td>{describeOrderStatus(String(order.status))}</td>
                    <td>{order.version}</td>
                    <td>{formatDateTime(order.updatedAt)}</td>
                    {canSelect ? (
                      <td>
                        <button
                          type="button"
                          className="order-list__select"
                          aria-pressed={isSelected}
                          onClick={() => onSelectOrder?.(order.orderId)}
                        >
                          {isSelected ? 'Ocultar detalle' : 'Ver detalle'}
                        </button>
                      </td>
                    ) : null}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : null}
    </section>
  );
}

export default OrderList;