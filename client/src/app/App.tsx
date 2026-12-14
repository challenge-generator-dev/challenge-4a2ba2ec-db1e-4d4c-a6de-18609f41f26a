import { useMemo } from 'react';
import { loadApiConfig } from './config';
import { HttpClient } from '../shared/http/http-client';
import { HttpOrderGateway } from '../features/orders/adapters/http-order-gateway';
import { OrdersPage } from '../features/orders/pages/OrdersPage';

export function App() {
  const gateway = useMemo(() => {
    const config = loadApiConfig();
    const httpClient = new HttpClient(config.baseUrl);

    return new HttpOrderGateway(httpClient);
  }, []);

  return (
    <div className="app-shell">
      <header className="app-shell__header">
        <h1>Gestión de órdenes</h1>
        <p>
          Crea, consulta, actualiza y elimina órdenes contra el API de órdenes.
        </p>
      </header>
      <main className="app-shell__main">
        <OrdersPage
          lister={gateway}
          creator={gateway}
          reader={gateway}
          updater={gateway}
          deleter={gateway}
        />
      </main>
    </div>
  );
}

export default App;