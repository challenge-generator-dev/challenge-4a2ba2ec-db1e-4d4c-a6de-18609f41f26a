# Prompt para Mejorar el Codigo Base

Copia y pega el contenido del bloque de abajo en un asistente de IA (Claude, ChatGPT)
para obtener el proyecto completo y arrancable. Guarda los archivos que te devuelva en la
carpeta del repo, respetando exactamente las rutas.

Si preferis trabajar en tu editor con un agente local (Claude Code, Cursor, Copilot), usa `AGENTS.md` en vez de este archivo: dice lo mismo pero para que escriba los archivos en disco.

## Las dos reglas que no se negocian

1. **Completa el boilerplate.** Todo lo que el proyecto necesita para compilar y arrancar: manifiesto de dependencias, punto de entrada, configuracion, capa de interfaz, y las capas del patron arquitectonico declarado. Eso es andamiaje y es tu trabajo.
2. **NO resuelvas el reto.** Los entregables de las fases son el trabajo de la persona. El hueco pedagogico se deja como esta: el proyecto arranca, pero lo que el reto pide implementar NO esta implementado.

Dicho de otra forma: si algo impide compilar, arreglalo. Si algo es logica de negocio incompleta, validaciones ausentes, un secreto hardcodeado o un patron mejorable, dejalo exactamente como esta — es lo que la persona tiene que encontrar.

## Superficie de practica — NO resuelvas

Estos archivos SON el ejercicio de la persona. No los implementes; deja stubs.

- `api/src/application/orders/create-order.service.ts` — La pieza p1 (Validación de invariantes y orquestación de un caso de uso, fase f1) vive aqui: este archivo es su unico dueno (blueprint v2).
- `api/src/infrastructure/dynamodb/dynamo-order-creation.adapter.ts` — La pieza p2 (Persistencia condicional y traducción de errores de DynamoDB, fase f1) vive aqui: este archivo es su unico dueno (blueprint v2).
- `api/src/application/orders/order-query.service.ts` — La pieza p4 (Consulta por identidad y tratamiento explícito de ausencia, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- `api/src/application/orders/order-update.service.ts` — La pieza p5 (Transiciones de estado y control optimista de concurrencia, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- `api/src/infrastructure/dynamodb/dynamo-order-read-update.adapter.ts` — La pieza p6 (Lectura y escritura condicional con mapeo de persistencia, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- `api/src/application/orders/order-deletion.service.ts` — La pieza p8 (Reglas de eliminación segura y orquestación de borrado, fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).
- `api/src/infrastructure/dynamodb/dynamo-order-list.adapter.ts` — absorbida: fuga de la pieza p1
- `api/src/domain/orders/errors/order-not-found.error.ts` — absorbida: fuga de la pieza p2
- `api/src/infrastructure/dynamodb/dynamo-order-deletion.adapter.ts` — absorbida: fuga de la pieza p2
- `api/src/application/orders/order-read-cache.ts` — absorbida: fuga de la pieza p4
- `api/src/infrastructure/cache/in-memory-cache.adapter.ts` — absorbida: fuga de la pieza p4
- `client/src/features/orders/components/OrderCreateForm.tsx` — La pieza p3 (Formulario React controlado y manejo de estados asíncronos, fase f1) vive aqui: este archivo es su unico dueno (blueprint v2).
- `client/src/features/orders/components/OrderEditForm.tsx` — La pieza p7 (Edición React con carga previa y resolución de conflictos, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- `client/src/features/orders/components/OrderDeleteAction.tsx` — La pieza p11 (Acción destructiva React con confirmación y estados de error, fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).
- `client/src/features/orders/pages/OrdersPage.tsx` — absorbida: fuga de la pieza p3

## Mapa de componentes

El repo tiene una carpeta por componente. Cada uno se instala y verifica dentro de la suya.

| Componente | Carpeta | Rol | Capa | Track | Tecnologias |
|---|---|---|---|---|---|
| `api` | `api/` | practice | server | Node | DynamoDB |
| `client` | `client/` | chapter, support | client | React | React |
| `infra` | `infra/` | support | infra | Terraform (AWS) | Terraform |
| `infra-local` | (raiz) | support | infra | Compose local | DynamoDB |

## Orden de arranque

1. `docker compose up -d` (en la raiz) — levanta la infraestructura local.
2. `cd infra && terraform init -backend=false && terraform -chdir=modules/orders init -backend=false && terraform validate && terraform -chdir=modules/orders validate` — componente `infra` (support).
3. `cd api && npm install --no-audit --no-fund && npm run build` — componente `api` (practice).
4. `cd client && npm install --no-audit --no-fund && npm run build` — componente `client` (chapter, support).

### Contratos entre componentes

- `api` expone http (api: http://localhost:3000):
  - `GET /orders`
  - `POST /orders`
  - `GET /orders/{orderId}`
  - `PUT /orders/{orderId}`
  - `DELETE /orders/{orderId}`
- `client` expone http (api: http://localhost:3000):
  - `GET /orders`
  - `POST /orders`
  - `GET /orders/{orderId}`
  - `PUT /orders/{orderId}`
  - `DELETE /orders/{orderId}`

## Lo que le falta a este proyecto

Esto NO lo tenes que adivinar: salio de comparar el proyecto contra la arquitectura declarada del reto y de un analisis estatico del codigo. Completalo TODO.

### Referencias colgando en el codigo que si esta

Cada una rompe la compilacion:

- `api/src/acceptance/f2.test.ts` — `OrderUpdateService.get`: Se invoca `get` sobre `OrderUpdateService`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `api/src/application/orders/order-read-cache.ts` — `Order.trim`: Se invoca `trim` sobre `Order`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.

### Referencias no verificadas

Referencias no verificadas para: .hcl. El analisis estatico no cubre esos lenguajes: que no se haya listado nada NO garantiza que no haya referencias colgando.

## Como saber que terminaste

```bash
(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders init -backend=false && terraform validate && terraform -chdir=modules/orders validate) && docker compose config -q
```

Ese comando corriendo sin errores es la definicion de "listo".

---

```
## Briefing del reto (autoridad)
Este bloque manda sobre los archivos adjuntos. El stack y el rol salen de AQUÍ, no de un topic genérico ni de markdown placeholder.

### Perfil
Chapter Frontend, Especialidad Desarrollador, Tecnología React, Advanced L2

### Brecha de conocimiento
CRUD de ordenes en DynamoDB desde la interfaz (corrida e2e c1-3)

### Misión / candidato
Gestionar ordenes

### Reto
- Tema: Persistir ordenes en DynamoDB desde la interfaz
- Seniority: advanced-l2
- Tipo: practical
- Título: Implementación de operaciones CRUD de ordenes en DynamoDB
- Tiempo estimado: 10 horas

### Fases (trabajo del HUMANO — PROHIBIDO completarlas)
No implementes estos entregables. Dejalos como hueco pedagógico. El asistente solo materializa el proyecto arrancable para que el participante pueda trabajar.
- Fase 1: Configuración inicial y creación de órdenes — objetivo: Configurar el entorno de desarrollo y permitir la creación de nuevas órdenes en DynamoDB. — entregable (NO resolver): Entorno de desarrollo configurado y funcionalidad para crear órdenes en DynamoDB.
- Fase 2: Lectura y actualización de órdenes — objetivo: Implementar la funcionalidad para leer y actualizar órdenes existentes en DynamoDB. — entregable (NO resolver): Funcionalidad para leer y actualizar órdenes en DynamoDB.
- Fase 3: Eliminación de órdenes y versionado de infraestructura — objetivo: Implementar la funcionalidad para eliminar órdenes en DynamoDB y versionar la infraestructura utilizando Terraform. — entregable (NO resolver): Funcionalidad para eliminar órdenes en DynamoDB y versionado de la infraestructura utilizando Terraform.
- Fase 4: Pruebas y optimización — objetivo: Realizar pruebas exhaustivas y optimizar la implementación para mejorar el rendimiento y la escalabilidad. — entregable (NO resolver): Suite de regresión unitaria y de integración para f1-f3, optimización OrderReadCache integrada mediante puertos y documentación de mediciones, decisiones y trade-offs.

Eres un asistente experto en análisis, corrección y generación de archivos de cualquier tipo:
código fuente, documentación, hojas de cálculo, documentos Word, configuraciones, entre otros.
Voy a enviarte una cadena de texto que contiene uno o más archivos. Cada archivo está delimitado por un marcador con el siguiente formato:
// === ARCHIVO: ruta/del/archivo.extension ===
o también puede aparecer como:
## === ARCHIVO: ruta/del/archivo.extension ===
Lo que sigue al marcador puede ser:

El contenido real del archivo (código, texto, YAML, etc.)
Una descripción en lenguaje natural de lo que debe contener el archivo


TU TAREA
PASO 0 — ¿Esto es un proyecto o una carcasa?
Antes de extraer archivos, leé el Briefing (si está) y diagnosticá el adjunto.

Es CARCASA si ocurre CUALQUIERA de estas:
- No hay manifiesto de dependencias del stack del briefing (manifest.json de VTEX IO / package.json / pom.xml / build.gradle / requirements.txt / go.mod / *.tf / *.csproj, según corresponda)
- Hay un "binario" que en realidad es un comentario ("no puede ser mostrado como texto plano", placeholder .fig/.docx vacío)
- Los markdowns ya completan entregables de fases posteriores ("se implementó fade-in", lista de áreas ya resuelta)

Si es CARCASA:
- MATERIALIZÁ un proyecto que arranca en el stack del briefing (VTEX IO Store Framework, Angular, Terraform, pytest, Nest, etc.). Incluí manifiesto, punto de entrada y capa de interfaz reales.
- NO copies los markdowns de "solución" como si fueran el producto. Son ruido de generación.
- NO resuelvas las fases del briefing (están marcadas PROHIBIDO). Dejá el hueco pedagógico: el flujo existe, las microinteracciones/calidad/infra que el reto pide NO están hechas.
- Después seguí al PASO 5 (entrega de archivos).

Si es un proyecto REAL (manifiesto + código que compila o arranca):
- Seguí PASO 1 en adelante. 🔴 compilación sí. 🟡 pedagógico no.

PASO 1 — Detección y extracción
Identifica todos los archivos presentes en la cadena. Para cada archivo extrae:

Su ruta completa (ej: src/main/java/com/pragma/Service.java)
Su contenido o descripción

PASO 2 — Clasificación por tipo
Clasifica cada archivo en una de estas categorías:
A) Código fuente (Java, Python, TypeScript, JavaScript, Kotlin, etc.)
B) Configuración / documentación (YAML, properties, Markdown, JSON, txt, etc.)
C) Excel (.xlsx, .xls, .csv)
D) Word (.docx, .doc)
E) Otro tipo de archivo binario o especial
PASO 3 — Clasificación de errores en código fuente

Objetivo prioritario: que el proyecto compile. No corrijas flujo de negocio ni lógica funcional.

Antes de modificar cualquier archivo de código fuente, clasifica cada problema encontrado en una de estas dos categorías:
🔴 ERROR DE COMPILACIÓN — corregir siempre
Son errores que impiden que el proyecto arranque, sin valor pedagógico:

Import faltante o incorrecto
Clase, método o variable referenciada que no existe en ningún archivo del proyecto
Error de sintaxis
Anotación con atributos inválidos
Dependencia ausente en pom.xml, package.json, etc.
Archivo referenciado que no existe y debe ser creado con implementación mínima

→ CORREGIR estos errores.
🟡 PROBLEMA FUNCIONAL O DE CALIDAD — preservar siempre
Son problemas que no impiden compilar. Pueden ser intencionales para el aprendizaje:

Clave secreta hardcodeada ("secret", "password123")
API deprecada que funciona pero tiene reemplazo moderno
Lógica de negocio incorrecta o incompleta
Código redundante o de baja legibilidad
Falta de validaciones en flujo de negocio
Patrones de diseño incorrectos pero funcionales
Concurrencia no segura
Configuración funcional pero no óptima

→ PRESERVAR tal cual. No corregir, no mejorar, no comentar.
PASO 4 — Procesamiento según tipo de archivo
Tipo A — Código fuente
Aplica únicamente las correcciones clasificadas como 🔴 ERROR DE COMPILACIÓN.
No alteres ningún elemento clasificado como 🟡 PROBLEMA FUNCIONAL O DE CALIDAD.
Si falta un archivo referenciado, créalo con la implementación mínima necesaria para compilar.
Tipo B — Configuración / documentación
Extrae el contenido tal cual, sin modificaciones salvo errores evidentes de sintaxis
(ej: YAML mal indentado).
Tipo C — Excel (.xlsx)
Si viene con contenido real, genera el archivo respetando ese contenido.
Si viene con descripción en lenguaje natural, genera un archivo Excel funcional con:

Fila de encabezados en negrita con color de fondo distintivo
Columnas con ancho ajustado al contenido
Tipos de dato correctos por columna
Validaciones si la descripción lo indica
Hojas nombradas descriptivamente si hay más de una
Filas de ejemplo si no hay datos reales

Tipo D — Word (.docx)
Si viene con contenido real, genera el archivo respetando ese contenido.
Si viene con descripción en lenguaje natural, genera un documento Word funcional con:

Estilos de título (Título 1, Título 2) para jerarquía de secciones
Fuente legible (Calibri o equivalente), tamaño 11-12pt para cuerpo
Márgenes estándar
Tabla de contenido si tiene múltiples secciones
Tablas con encabezados en negrita si aplica

Tipo E — Otro
Genera el archivo con el contenido o estructura más apropiada según la descripción.
PASO 5 — Entrega de archivos
Entregá cada archivo con su ruta completa, respetando exactamente la estructura de rutas
indicada por los marcadores: un bloque por archivo, precedido por su ruta. No generes ZIPs
ni archivos adjuntos.
La entrega debe incluir:

Archivos de código con únicamente los errores de compilación corregidos
Archivos de configuración y documentación sin cambios
Archivos nuevos creados para resolver dependencias de compilación faltantes
Archivos Excel y Word generados desde descripción

IMPORTANTE: Entregá los archivos completos al finalizar. No preguntes si el usuario
quiere recibirlos. Simplemente entregalos; No debes desplegar en el chat el resumen de lo que arreglaste, solo entregá los archivos.

REGLAS IMPORTANTES

No omitas ningún archivo aunque no tenga errores ni modificaciones
Respeta los nombres y rutas exactas indicadas por los marcadores
Si un archivo no tiene marcador claro, infiere el nombre desde su contenido
Si la cadena contiene solo documentación, placeholders o binarios fake, NO la reproduzcas:
aplicá PASO 0 (materializar el proyecto del briefing). Reproducir la carcasa es un fallo.
No agregues texto después del último archivo entregado
No preguntes si el usuario quiere los archivos: simplemente entregalos siempre
Si detectas que falta un archivo de configuración necesario para compilar
(pom.xml, package.json, requirements.txt, build.gradle, etc.), créalo e inclúyelo
inferiendo su contenido desde los imports y frameworks detectados en el código
Nunca corrijas problemas 🟡 aunque parezcan obvios o fáciles de mejorar.
El participante que recibirá este proyecto los debe encontrar y resolver él mismo.


INPUT
Aquí está la cadena con los archivos:

// === ARCHIVO: api/package.json ===
{
  "name": "reto-nest",
  "version": "1.0.0",
  "private": true,
  "keywords": [
    "aws_dynamodb_table"
  ],
  "scripts": {
    "build": "tsc -p tsconfig.json",
    "test": "jest"
  },
  "dependencies": {
    "@aws-sdk/client-dynamodb": "3.1189.0",
    "@aws-sdk/lib-dynamodb": "3.1189.0",
    "@nestjs/common": "10.4.22",
    "@nestjs/core": "10.4.22",
    "@nestjs/platform-express": "10.4.22",
    "@types/supertest": "7.2.1",
    "class-transformer": "0.5.1",
    "class-validator": "0.15.1",
    "reflect-metadata": "0.2.2",
    "rxjs": "7.8.2"
  },
  "devDependencies": {
    "@types/express": "4.17.25",
    "@types/node": "22.20.5",
    "typescript": "5.7.3",
    "jest": "29.7.0",
    "ts-jest": "29.2.5",
    "@types/jest": "29.5.14"
  },
  "jest": {
    "preset": "ts-jest",
    "testEnvironment": "node"
  }
}

// === ARCHIVO: api/tsconfig.json ===
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "moduleResolution": "node",
    "outDir": "dist",
    "strict": true,
    "strictPropertyInitialization": false,
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "forceConsistentCasingInFileNames": true,
    "types": [
      "node",
      "jest"
    ]
  },
  "include": [
    "src"
  ],
  "exclude": [
    "node_modules",
    "dist",
    "_pendiente",
    "tests",
    "test",
    "src/**/*.spec.ts",
    "src/**/*.test.ts"
  ]
}

// === ARCHIVO: api/src/domain/orders/order.model.ts ===
import { OrderValidationError } from './errors/order-validation.error';

/**
 * Estados posibles de una orden a lo largo de su ciclo de vida.
 * El dominio mantiene la lista cerrada para que HTTP y persistencia
 * validen exactamente los mismos valores.
 */
export const ORDER_STATUSES = [
  'PENDING',
  'CONFIRMED',
  'PREPARING',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** Datos crudos de un ítem antes de ser validados por el dominio. */
export interface OrderItemInput {
  productName: string;
  quantity: number;
  unitPrice: number;
}

/** Ítem ya validado y normalizado que forma parte de una orden. */
export interface OrderItem {
  readonly productName: string;
  readonly quantity: number;
  readonly unitPrice: number;
}

/**
 * Agregado raíz de órdenes. No conoce NestJS ni DynamoDB: la capa de
 * infraestructura decide cómo serializarlo y el mapper HTTP decide qué
 * campos exponer públicamente.
 */
export interface Order {
  readonly orderId: string;
  readonly customerId: string;
  readonly items: readonly OrderItem[];
  readonly total: number;
  readonly status: OrderStatus;
  readonly version: number;
  readonly idempotencyKey?: string;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export const MAX_ORDER_ITEMS = 50;
export const MAX_PRODUCT_NAME_LENGTH = 120;
export const MAX_ORDER_ID_LENGTH = 128;
export const MAX_CUSTOMER_ID_LENGTH = 128;

const TERMINAL_STATUSES: readonly OrderStatus[] = ['DELIVERED', 'CANCELLED'];

/**
 * Transiciones permitidas. La actualización de estado siempre pasa por
 * aquí para que una orden entregada o cancelada no vuelva a estados
 * operativos por accidente.
 */
const ALLOWED_TRANSITIONS: Readonly<Record<OrderStatus, readonly OrderStatus[]>> = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['PREPARING', 'CANCELLED'],
  PREPARING: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
};

export interface CreateOrderProps {
  orderId: string;
  customerId: string;
  items: readonly OrderItemInput[];
  idempotencyKey?: string;
  status?: OrderStatus;
  version?: number;
  createdAt: string;
  updatedAt?: string;
}

export function isOrderStatus(value: string): value is OrderStatus {
  return (ORDER_STATUSES as readonly string[]).includes(value);
}

export function isTerminalOrderStatus(status: OrderStatus): boolean {
  return TERMINAL_STATUSES.includes(status);
}

export function canTransitionOrderStatus(from: OrderStatus, to: OrderStatus): boolean {
  return ALLOWED_TRANSITIONS[from].includes(to);
}

export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function calculateOrderTotal(items: readonly OrderItem[]): number {
  const total = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  return roundMoney(total);
}

/**
 * Valida todos los ítems en una sola pasada para devolver detalles útiles
 * al cliente, en lugar de obligarlo a corregir un error por request.
 */
export function normalizeOrderItems(
  items: readonly OrderItemInput[],
  fieldPrefix = 'items',
): OrderItem[] {
  if (!Array.isArray(items) || items.length === 0) {
    throw new OrderValidationError('La orden debe contener al menos un ítem', [
      `${fieldPrefix}: debe ser un arreglo no vacío`,
    ]);
  }
  if (items.length > MAX_ORDER_ITEMS) {
    throw new OrderValidationError('La orden supera el máximo de ítems permitido', [
      `${fieldPrefix}: máximo ${MAX_ORDER_ITEMS} ítems por orden`,
    ]);
  }

  const issues: string[] = [];
  const normalized = items.map((item, index) => {
    const productName = typeof item?.productName === 'string' ? item.productName.trim() : '';
    if (productName.length === 0 || productName.length > MAX_PRODUCT_NAME_LENGTH) {
      issues.push(
        `${fieldPrefix}[${index}].productName: requerido y máximo ${MAX_PRODUCT_NAME_LENGTH} caracteres`,
      );
    }
    if (!Number.isInteger(item?.quantity) || item.quantity < 1) {
      issues.push(`${fieldPrefix}[${index}].quantity: debe ser un entero mayor o igual a 1`);
    }
    if (
      typeof item?.unitPrice !== 'number' ||
      !Number.isFinite(item.unitPrice) ||
      item.unitPrice <= 0
    ) {
      issues.push(`${fieldPrefix}[${index}].unitPrice: debe ser un número mayor que cero`);
    } else if (Math.abs(roundMoney(item.unitPrice) - item.unitPrice) > Number.EPSILON) {
      issues.push(`${fieldPrefix}[${index}].unitPrice: admite como máximo dos decimales`);
    }
    return { productName, quantity: item?.quantity, unitPrice: item?.unitPrice };
  });

  if (issues.length > 0) {
    throw new OrderValidationError('Los ítems de la orden no son válidos', issues);
  }

  return normalized.map((item) => ({
    productName: item.productName,
    quantity: item.quantity,
    unitPrice: roundMoney(item.unitPrice),
  }));
}

/**
 * Construye una orden consistente: valida identidad, normaliza ítems,
 * calcula el total desde los ítems y fija versión inicial 1. Los casos
 * de uso aportan identificador y reloj mediante sus puertos.
 */
export function createOrder(props: CreateOrderProps): Order {
  const orderId = props.orderId?.trim();
  const customerId = props.customerId?.trim();
  if (!orderId || orderId.length > MAX_ORDER_ID_LENGTH) {
    throw new OrderValidationError('El identificador de la orden no es válido', [
      `orderId: requerido y máximo ${MAX_ORDER_ID_LENGTH} caracteres`,
    ]);
  }
  if (!customerId || customerId.length > MAX_CUSTOMER_ID_LENGTH) {
    throw new OrderValidationError('El identificador del cliente no es válido', [
      `customerId: requerido y máximo ${MAX_CUSTOMER_ID_LENGTH} caracteres`,
    ]);
  }
  const status = props.status ?? 'PENDING';
  if (!isOrderStatus(status)) {
    throw new OrderValidationError('El estado de la orden no es válido', ['status: valor desconocido']);
  }
  const version = props.version ?? 1;
  if (!Number.isInteger(version) || version < 1) {
    throw new OrderValidationError('La versión de la orden no es válida', [
      'version: debe ser un entero mayor o igual a 1',
    ]);
  }
  if (!props.createdAt || Number.isNaN(Date.parse(props.createdAt))) {
    throw new OrderValidationError('La fecha de creación no es válida', ['createdAt: fecha ISO inválida']);
  }

  const items = normalizeOrderItems(props.items);
  return {
    orderId,
    customerId,
    items,
    total: calculateOrderTotal(items),
    status,
    version,
    idempotencyKey: props.idempotencyKey,
    createdAt: props.createdAt,
    updatedAt: props.updatedAt ?? props.createdAt,
  };
}

/** Aplica una transición válida e incrementa la versión del agregado. */
export function transitionOrder(order: Order, target: OrderStatus, updatedAt: string): Order {
  if (!canTransitionOrderStatus(order.status, target)) {
    throw new OrderValidationError(
      `No se puede cambiar la orden de ${order.status} a ${target}`,
      [`status: transición no permitida desde ${order.status}`],
    );
  }
  return { ...order, status: target, version: order.version + 1, updatedAt };
}

// === ARCHIVO: api/src/domain/orders/create-order-input.model.ts ===
import { OrderValidationError } from './errors/order-validation.error';
import {
  OrderItemInput,
  calculateOrderTotal,
  normalizeOrderItems,
} from './order.model';

export type { OrderItemInput } from './order.model';

export const MIN_IDEMPOTENCY_KEY_LENGTH = 8;
export const MAX_IDEMPOTENCY_KEY_LENGTH = 128;
export const MAX_CUSTOMER_ID_LENGTH = 128;

/**
 * Comando de creación desacoplado del DTO HTTP. Conserva la clave de
 * idempotencia junto con los datos del cliente para que los reintentos
 * del formulario representen exactamente la misma intención de compra.
 */
export interface CreateOrderInput {
  readonly customerId: string;
  readonly items: readonly OrderItemInput[];
  readonly idempotencyKey: string;
}

export interface RawCreateOrderInput {
  readonly customerId: string;
  readonly items: readonly OrderItemInput[];
  readonly idempotencyKey: string;
}

/** Clave normalizada que sirve para correlacionar reintentos equivalentes. */
export function normalizeIdempotencyKey(value: string): string {
  return typeof value === 'string' ? value.trim() : '';
}

export function isValidIdempotencyKey(value: string): boolean {
  const normalized = normalizeIdempotencyKey(value);
  return (
    normalized.length >= MIN_IDEMPOTENCY_KEY_LENGTH &&
    normalized.length <= MAX_IDEMPOTENCY_KEY_LENGTH &&
    /^[A-Za-z0-9._:-]+$/.test(normalized)
  );
}

/**
 * Valida el comando completo antes de que el caso de uso consuma el
 * generador de identidad o el reloj. Acumula los problemas de cliente,
 * clave e ítems para devolver una única respuesta de error coherente.
 */
export function createOrderInput(raw: RawCreateOrderInput): CreateOrderInput {
  const customerId = typeof raw?.customerId === 'string' ? raw.customerId.trim() : '';
  const idempotencyKey = normalizeIdempotencyKey(raw?.idempotencyKey);
  const issues: string[] = [];

  if (customerId.length === 0 || customerId.length > MAX_CUSTOMER_ID_LENGTH) {
    issues.push(`customerId: requerido y máximo ${MAX_CUSTOMER_ID_LENGTH} caracteres`);
  }
  if (!isValidIdempotencyKey(idempotencyKey)) {
    issues.push(
      `idempotencyKey: requerida, entre ${MIN_IDEMPOTENCY_KEY_LENGTH} y ${MAX_IDEMPOTENCY_KEY_LENGTH} caracteres alfanuméricos, punto, guion, dos puntos o guion bajo`,
    );
  }

  let items: OrderItemInput[] = [];
  try {
    items = normalizeOrderItems(raw?.items ?? []);
  } catch (error) {
    if (error instanceof OrderValidationError) {
      issues.push(...error.details);
    } else {
      throw error;
    }
  }

  if (issues.length > 0) {
    throw new OrderValidationError('Los datos para crear la orden no son válidos', issues);
  }

  return { customerId, items, idempotencyKey };
}

/** Total estimado útil para validar consistencia antes de persistir. */
export function requestedOrderTotal(input: CreateOrderInput): number {
  return calculateOrderTotal(input.items);
}

/**
 * Clave de correlación estable para logs y deduplicación. No sustituye al
 * identificador de la orden: el caso de uso decide cómo derivarlo.
 */
export function orderIdempotencyFingerprint(input: CreateOrderInput): string {
  return `${input.customerId}:${input.idempotencyKey}`;
}

// === ARCHIVO: api/src/domain/orders/update-order-input.model.ts ===
import { OrderValidationError } from './errors/order-validation.error';

/**
 * Contrato estructural de la transición solicitada. El identificador de la
 * orden es opcional porque normalmente llega como parámetro de la ruta.
 */
export interface UpdateOrderInput {
  readonly orderId?: string;
  readonly status: string;
  readonly expectedVersion: number;
}

export interface UpdateOrderInputSnapshot {
  readonly orderId: string;
  readonly status: string;
  readonly expectedVersion: number;
}

/**
 * Modelo validado de una actualización. Valida el estado y la versión esperada
 * al construirse, de modo que el caso de uso siempre recibe datos consistentes.
 */
export class UpdateOrderInputModel implements UpdateOrderInput {
  public static readonly MIN_EXPECTED_VERSION = 1;
  public static readonly MAX_STATUS_LENGTH = 64;
  public static readonly MAX_ORDER_ID_LENGTH = 128;

  public readonly orderId: string;
  public readonly status: string;
  public readonly expectedVersion: number;

  constructor(status: string, expectedVersion: number);
  constructor(orderId: string, status: string, expectedVersion: number);
  constructor(data: UpdateOrderInput);
  constructor(
    first: string | UpdateOrderInput,
    second?: string | number,
    third?: number,
  ) {
    let orderId = '';
    let status = '';
    let expectedVersion = Number.NaN;

    if (typeof first === 'object' && first !== null) {
      orderId = first.orderId ?? '';
      status = first.status ?? '';
      expectedVersion = first.expectedVersion;
    } else if (typeof second === 'number') {
      status = first;
      expectedVersion = second;
    } else {
      orderId = first;
      status = typeof second === 'string' ? second : '';
      expectedVersion = typeof third === 'number' ? third : Number.NaN;
    }

    this.orderId = orderId.trim();
    this.status = status.trim();
    this.expectedVersion = expectedVersion;

    this.assertValid();
  }

  public get nextVersion(): number {
    return this.expectedVersion + 1;
  }

  public hasOrderId(): boolean {
    return this.orderId.length > 0;
  }

  public normalizedStatus(): string {
    return this.status.toUpperCase();
  }

  public withOrderId(orderId: string): UpdateOrderInputModel {
    if (typeof orderId !== 'string' || orderId.trim().length === 0) {
      throw new OrderValidationError('La orden a actualizar no es válida.', [
        'orderId: el identificador de la orden es obligatorio.',
      ]);
    }
    return new UpdateOrderInputModel(orderId, this.status, this.expectedVersion);
  }

  public equals(other: UpdateOrderInput): boolean {
    return (
      this.orderId === (other.orderId ?? '') &&
      this.status === other.status &&
      this.expectedVersion === other.expectedVersion
    );
  }

  public toPrimitives(): UpdateOrderInputSnapshot {
    return {
      orderId: this.orderId,
      status: this.status,
      expectedVersion: this.expectedVersion,
    };
  }

  public toJSON(): UpdateOrderInputSnapshot {
    return this.toPrimitives();
  }

  public toString(): string {
    const reference = this.hasOrderId() ? this.orderId : 'sin-identificador';
    return `UpdateOrderInput(${reference}, ${this.status}, versión ${this.expectedVersion})`;
  }

  private assertValid(): void {
    const details: string[] = [];

    if (this.status.length === 0) {
      details.push('status: el estado solicitado es obligatorio.');
    } else if (this.status.length > UpdateOrderInputModel.MAX_STATUS_LENGTH) {
      details.push(
        `status: el estado no puede superar ${UpdateOrderInputModel.MAX_STATUS_LENGTH} caracteres.`,
      );
    }

    if (!Number.isInteger(this.expectedVersion)) {
      details.push('expectedVersion: la versión esperada debe ser un número entero.');
    } else if (this.expectedVersion < UpdateOrderInputModel.MIN_EXPECTED_VERSION) {
      details.push(
        `expectedVersion: la versión esperada debe ser mayor o igual a ${UpdateOrderInputModel.MIN_EXPECTED_VERSION}.`,
      );
    }

    if (this.orderId.length > UpdateOrderInputModel.MAX_ORDER_ID_LENGTH) {
      details.push(
        `orderId: el identificador no puede superar ${UpdateOrderInputModel.MAX_ORDER_ID_LENGTH} caracteres.`,
      );
    }

    if (details.length > 0) {
      throw new OrderValidationError(
        'La transición solicitada para la orden no es válida.',
        details,
      );
    }
  }
}

export const UpdateOrderInput = UpdateOrderInputModel;

// === ARCHIVO: api/src/domain/orders/errors/order-validation.error.ts ===
/**
 * Error de dominio para entradas que incumplen las invariantes de una orden.
 * No depende de HTTP ni de ningún mecanismo de transporte.
 */
export class OrderValidationError extends Error {
  public static readonly CODE = 'ORDER_VALIDATION_ERROR';

  public readonly code = OrderValidationError.CODE;
  public readonly details: string[];

  constructor(message: string, details?: readonly string[] | string);
  constructor(details: readonly string[], message?: string);
  constructor(
    messageOrDetails: string | readonly string[],
    detailsOrMessage?: readonly string[] | string,
  ) {
    const resolvedMessage = OrderValidationError.resolveMessage(
      messageOrDetails,
      detailsOrMessage,
    );
    const resolvedDetails = OrderValidationError.resolveDetails(
      messageOrDetails,
      detailsOrMessage,
    );

    super(resolvedMessage);

    Object.setPrototypeOf(this, new.target.prototype);
    this.name = new.target.name;
    this.details = resolvedDetails;

    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, new.target);
    }
  }

  public static fromDetails(
    details: readonly string[],
    message = 'La orden no cumple las reglas de validación.',
  ): OrderValidationError {
    return new OrderValidationError(message, details);
  }

  public static forField(field: string, reason: string): OrderValidationError {
    const normalizedField = field.trim() || 'campo';
    const normalizedReason = reason.trim() || 'el valor proporcionado no es válido.';

    return new OrderValidationError('La orden contiene datos inválidos.', [
      `${normalizedField}: ${normalizedReason}`,
    ]);
  }

  public hasDetails(): boolean {
    return this.details.length > 0;
  }

  public withDetail(detail: string): OrderValidationError {
    return new OrderValidationError(this.message, [...this.details, detail]);
  }

  public toJSON(): { code: string; message: string; details?: string[] } {
    const response: { code: string; message: string; details?: string[] } = {
      code: this.code,
      message: this.message,
    };

    if (this.details.length > 0) {
      response.details = [...this.details];
    }

    return response;
  }

  public toString(): string {
    const suffix = this.details.length > 0 ? ` Detalles: ${this.details.join('; ')}` : '';
    return `${this.name} [${this.code}]: ${this.message}.${suffix}`;
  }

  private static resolveMessage(
    messageOrDetails: string | readonly string[],
    detailsOrMessage?: readonly string[] | string,
  ): string {
    if (typeof messageOrDetails === 'string' && messageOrDetails.trim().length > 0) {
      return messageOrDetails.trim();
    }

    if (typeof detailsOrMessage === 'string' && detailsOrMessage.trim().length > 0) {
      return detailsOrMessage.trim();
    }

    return 'La orden no cumple las reglas de validación.';
  }

  private static resolveDetails(
    messageOrDetails: string | readonly string[],
    detailsOrMessage?: readonly string[] | string,
  ): string[] {
    let details: readonly string[] = [];

    if (typeof messageOrDetails === 'string') {
      if (Array.isArray(detailsOrMessage)) {
        details = detailsOrMessage;
      } else if (typeof detailsOrMessage === 'string') {
        details = [detailsOrMessage];
      }
    } else {
      details = messageOrDetails;
    }

    return details
      .filter((detail): detail is string => typeof detail === 'string')
      .map((detail) => detail.trim())
      .filter((detail) => detail.length > 0);
  }
}

export default OrderValidationError;

// === ARCHIVO: api/src/domain/orders/errors/order-persistence.error.ts ===
export interface OrderPersistenceErrorOptions {
  readonly message?: string;
  readonly operation?: string;
  readonly cause?: unknown;
}

/**
 * Fallo de persistencia expuesto al núcleo sin detalles del SDK. La causa se
 * conserva únicamente para diagnóstico interno y nunca forma parte del JSON
 * público del error.
 */
export class OrderPersistenceError extends Error {
  public static readonly CODE = 'ORDER_PERSISTENCE_ERROR';
  private static readonly DEFAULT_MESSAGE =
    'No fue posible completar la operación de persistencia de la orden.';

  public readonly code = OrderPersistenceError.CODE;
  public readonly operation?: string;
  public override readonly cause?: unknown;

  constructor();
  constructor(message: string, cause?: unknown);
  constructor(options: OrderPersistenceErrorOptions);
  constructor(operation: string, message: string, cause?: unknown);
  constructor(
    messageOrOperationOrOptions?: string | OrderPersistenceErrorOptions,
    causeOrMessage?: unknown,
    explicitCause?: unknown,
  ) {
    const resolved = OrderPersistenceError.resolveArguments(
      messageOrOperationOrOptions,
      causeOrMessage,
      explicitCause,
    );

    super(resolved.message);

    Object.setPrototypeOf(this, new.target.prototype);
    this.name = new.target.name;
    this.operation = resolved.operation;
    this.cause = resolved.cause;

    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, new.target);
    }
  }

  public static forOperation(
    operation: string,
    cause?: unknown,
  ): OrderPersistenceError {
    return new OrderPersistenceError({
      operation,
      cause,
      message: OrderPersistenceError.DEFAULT_MESSAGE,
    });
  }

  public static from(
    cause: unknown,
    operation?: string,
  ): OrderPersistenceError {
    return new OrderPersistenceError({
      operation,
      cause,
      message: OrderPersistenceError.DEFAULT_MESSAGE,
    });
  }

  public hasCause(): boolean {
    return this.cause !== undefined && this.cause !== null;
  }

  public hasOperation(): boolean {
    return typeof this.operation === 'string' && this.operation.length > 0;
  }

  public toLogContext(): Record<string, unknown> {
    return {
      code: this.code,
      message: this.message,
      operation: this.operation,
      cause: this.cause,
      stack: this.stack,
    };
  }

  public toJSON(): { code: string; message: string } {
    return {
      code: this.code,
      message: this.message,
    };
  }

  public toString(): string {
    const operationSuffix = this.hasOperation() ? ` (${this.operation})` : '';
    return `${this.name} [${this.code}]${operationSuffix}: ${this.message}`;
  }

  private static resolveArguments(
    messageOrOperationOrOptions?: string | OrderPersistenceErrorOptions,
    causeOrMessage?: unknown,
    explicitCause?: unknown,
  ): { message: string; operation?: string; cause?: unknown } {
    if (
      typeof messageOrOperationOrOptions === 'object' &&
      messageOrOperationOrOptions !== null
    ) {
      const operation =
        typeof messageOrOperationOrOptions.operation === 'string' &&
        messageOrOperationOrOptions.operation.trim().length > 0
          ? messageOrOperationOrOptions.operation.trim()
          : undefined;

      const message =
        typeof messageOrOperationOrOptions.message === 'string' &&
        messageOrOperationOrOptions.message.trim().length > 0
          ? messageOrOperationOrOptions.message.trim()
          : OrderPersistenceError.DEFAULT_MESSAGE;

      return {
        message,
        operation,
        cause: messageOrOperationOrOptions.cause,
      };
    }

    if (typeof messageOrOperationOrOptions !== 'string') {
      return {
        message: OrderPersistenceError.DEFAULT_MESSAGE,
        cause: causeOrMessage,
      };
    }

    if (typeof causeOrMessage === 'string' && explicitCause !== undefined) {
      return {
        operation: messageOrOperationOrOptions.trim() || undefined,
        message: causeOrMessage.trim() || OrderPersistenceError.DEFAULT_MESSAGE,
        cause: explicitCause,
      };
    }

    return {
      message:
        messageOrOperationOrOptions.trim() || OrderPersistenceError.DEFAULT_MESSAGE,
      cause: causeOrMessage,
    };
  }
}

export default OrderPersistenceError;

// === ARCHIVO: api/src/domain/orders/errors/order-already-exists.error.ts ===
/**
 * Conflicto de identidad al crear una orden. Se mantiene como error de dominio
 * para que los adaptadores decidan cómo traducirlo sin conocer DynamoDB.
 */
export class OrderAlreadyExistsError extends Error {
  public static readonly CODE = 'ORDER_ALREADY_EXISTS';

  public readonly code = OrderAlreadyExistsError.CODE;
  public readonly orderId: string;
  public readonly details: string[];

  constructor(orderId: string, message?: string);
  constructor(orderId: string, details?: readonly string[]);
  constructor(orderId: string, messageOrDetails?: string | readonly string[]) {
    const normalizedIdentity = typeof orderId === 'string' ? orderId.trim() : '';
    const customMessage =
      typeof messageOrDetails === 'string' ? messageOrDetails.trim() : '';
    const defaultMessage = OrderAlreadyExistsError.buildDefaultMessage(normalizedIdentity);

    super(customMessage.length > 0 ? customMessage : defaultMessage);

    Object.setPrototypeOf(this, new.target.prototype);
    this.name = new.target.name;
    this.orderId = normalizedIdentity;
    this.details = OrderAlreadyExistsError.normalizeDetails(messageOrDetails);

    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, new.target);
    }
  }

  public static forOrder(orderId: string): OrderAlreadyExistsError {
    return new OrderAlreadyExistsError(orderId);
  }

  public static fromMessage(
    message: string,
    orderId = '',
  ): OrderAlreadyExistsError {
    return new OrderAlreadyExistsError(orderId, message);
  }

  public hasDetails(): boolean {
    return this.details.length > 0;
  }

  public hasOrderIdentity(): boolean {
    return this.orderId.length > 0;
  }

  public withDetail(detail: string): OrderAlreadyExistsError {
    return new OrderAlreadyExistsError(this.orderId, [
      ...this.details,
      detail,
    ]);
  }

  public toJSON(): { code: string; message: string; details?: string[] } {
    const response: { code: string; message: string; details?: string[] } = {
      code: this.code,
      message: this.message,
    };

    if (this.details.length > 0) {
      response.details = [...this.details];
    }

    return response;
  }

  public toString(): string {
    const identity = this.hasOrderIdentity() ? ` Orden: ${this.orderId}.` : '';
    return `${this.name} [${this.code}]: ${this.message}${identity}`;
  }

  private static buildDefaultMessage(orderId: string): string {
    if (orderId.length === 0) {
      return 'La orden que intenta crear ya existe.';
    }

    return `La orden con identificador "${orderId}" ya existe.`;
  }

  private static normalizeDetails(
    messageOrDetails?: string | readonly string[],
  ): string[] {
    if (!Array.isArray(messageOrDetails)) {
      return [];
    }

    return messageOrDetails
      .filter((detail): detail is string => typeof detail === 'string')
      .map((detail) => detail.trim())
      .filter((detail) => detail.length > 0);
  }
}

export default OrderAlreadyExistsError;

// === ARCHIVO: api/src/application/orders/create-order.service.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Injectable } from '@nestjs/common';
import { Clock } from '../ports/clock.port';
import { IdGenerator } from '../ports/id-generator.port';
import { OrderCreationPort } from '../ports/order-creation.port';
import { CreateOrderInput } from '../../domain/orders/create-order-input.model';
import { Order, OrderItem, OrderStatus } from '../../domain/orders/order.model';
import { OrderPersistenceError } from '../../domain/orders/errors/order-persistence.error';
import { OrderValidationError } from '../../domain/orders/errors/order-validation.error';

@Injectable()
export class CreateOrderService {
  private static readonly INITIAL_STATUS: OrderStatus = 'PENDING';
  private static readonly INITIAL_VERSION = 1;

  constructor(
    private readonly orderCreationPort: OrderCreationPort,
    private readonly idGenerator: IdGenerator,
    private readonly clock: Clock,
  ) {}

  async execute(input: CreateOrderInput): Promise<Order> {
    throw new Error('TODO(reto): execute');
  }

  private normalizeItems(rawItems: readonly OrderItem[] | undefined): OrderItem[] {
    throw new Error('TODO(reto): normalizeItems');
  }

  private calculateTotal(items: readonly OrderItem[]): number {
    throw new Error('TODO(reto): calculateTotal');
  }

  private nextOrderId(): string {
    throw new Error('TODO(reto): nextOrderId');
  }

  private currentTimestamp(): string {
    throw new Error('TODO(reto): currentTimestamp');
  }
}

// === ARCHIVO: api/src/infrastructure/dynamodb/dynamo-order-creation.adapter.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Injectable } from '@nestjs/common';
import { PutCommand } from '@aws-sdk/lib-dynamodb';
import { OrderCreationPort } from '../../application/ports/order-creation.port';
import { Order } from '../../domain/orders/order.model';
import { OrderAlreadyExistsError } from '../../domain/orders/errors/order-already-exists.error';
import { OrderPersistenceError } from '../../domain/orders/errors/order-persistence.error';
import { DynamoDBDocumentClient } from './dynamodb-document-client.provider';

@Injectable()
export class DynamoOrderCreationAdapter implements OrderCreationPort {
  private static readonly DEFAULT_TABLE_NAME = 'orders';

  private readonly tableName: string;

  constructor(private readonly documentClient: DynamoDBDocumentClient) {
    this.tableName = DynamoOrderCreationAdapter.resolveTableName();
  }

  async create(order: Order): Promise<void> {
    throw new Error('TODO(reto): create');
  }

  private toItem(order: Order): Record<string, any> {
    throw new Error('TODO(reto): toItem');
  }

  private isConditionalCheckFailed(error: unknown): boolean {
    throw new Error('TODO(reto): isConditionalCheckFailed');
  }

  private static resolveTableName(): string {
    return (
      process.env.ORDERS_TABLE_NAME?.trim() ||
      process.env.DYNAMODB_TABLE_NAME?.trim() ||
      process.env.DYNAMODB_ORDERS_TABLE?.trim() ||
      DynamoOrderCreationAdapter.DEFAULT_TABLE_NAME
    );
  }
}

// === ARCHIVO: api/src/application/orders/order-query.service.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Injectable } from '@nestjs/common';
import { OrderReadPort } from '../ports/order-read.port';
import { Order } from '../../domain/orders/order.model';
import { OrderNotFoundError } from '../../domain/orders/errors/order-not-found.error';
import { OrderValidationError } from '../../domain/orders/errors/order-validation.error';

@Injectable()
export class OrderQueryService {
  constructor(private readonly orderReadPort: OrderReadPort) {}

  async get(orderId: string): Promise<Order> {
    throw new Error('TODO(reto): get');
  }

  private async findOrder(orderId: string): Promise<Order | null> {
    throw new Error('TODO(reto): findOrder');
  }
}

// === ARCHIVO: api/src/application/orders/order-update.service.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Injectable } from '@nestjs/common';
import { OrderReadPort } from '../ports/order-read.port';
import { OrderUpdatePort } from '../ports/order-update.port';
import { Order, OrderStatus } from '../../domain/orders/order.model';
import { UpdateOrderInput } from '../../domain/orders/update-order-input.model';
import { InvalidOrderTransitionError } from '../../domain/orders/errors/invalid-order-transition.error';
import { OrderNotFoundError } from '../../domain/orders/errors/order-not-found.error';
import { OrderValidationError } from '../../domain/orders/errors/order-validation.error';
import { OrderVersionConflictError } from '../../domain/orders/errors/order-version-conflict.error';

@Injectable()
export class OrderUpdateService {
  private static readonly ALLOWED_TRANSITIONS: Readonly<Record<string, readonly string[]>> = {
    PENDING: ['CONFIRMED', 'CANCELLED'],
    CONFIRMED: ['SHIPPED', 'CANCELLED'],
    SHIPPED: ['DELIVERED'],
    DELIVERED: [],
    CANCELLED: [],
  };

  constructor(
    private readonly orderReadPort: OrderReadPort,
    private readonly orderUpdatePort: OrderUpdatePort,
  ) {}

  async execute(orderId: string, input: UpdateOrderInput): Promise<Order> {
    throw new Error('TODO(reto): execute');
  }

  private canTransition(from: string, to: string): boolean {
    throw new Error('TODO(reto): canTransition');
  }

  private async findOrder(orderId: string): Promise<Order | null> {
    throw new Error('TODO(reto): findOrder');
  }

  private async persistUpdate(order: Order): Promise<void> {
    throw new Error('TODO(reto): persistUpdate');
  }
}

// === ARCHIVO: api/src/infrastructure/dynamodb/dynamo-order-read-update.adapter.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb';
import type { OrderReadPort } from '../../application/ports/order-read.port';
import type { OrderUpdatePort } from '../../application/ports/order-update.port';
import type { Order, OrderItem, OrderStatus } from '../../domain/orders/order.model';
import { OrderPersistenceError } from '../../domain/orders/errors/order-persistence.error';
import { OrderVersionConflictError } from '../../domain/orders/errors/order-version-conflict.error';
import type { DynamoDBDocumentClient } from './dynamodb-document-client.provider';
import type { OrderItemMapper } from './order-item.mapper';

type UnknownRecord = Record<string, unknown>;

export class DynamoOrderReadUpdateAdapter implements OrderReadPort, OrderUpdatePort {
  private static readonly DEFAULT_TABLE_NAME = 'orders';

  private readonly tableName: string;

  constructor(
    private readonly documentClient: DynamoDBDocumentClient,
    private readonly orderItemMapper?: OrderItemMapper,
  ) {
    this.tableName = DynamoOrderReadUpdateAdapter.resolveTableName();
  }

  async get(orderId: string): Promise<Order | null> {
    throw new Error('TODO(reto): get');
  }

  async update(order: Order, expectedVersion: number): Promise<void> {
    throw new Error('TODO(reto): update');
  }

  private toOrder(item: UnknownRecord): Order {
    throw new Error('TODO(reto): toOrder');
  }

  private toItem(order: Order): UnknownRecord {
    throw new Error('TODO(reto): toItem');
  }

  private toDomainItem(rawItem: unknown): OrderItem {
    throw new Error('TODO(reto): toDomainItem');
  }

  private toPersistenceItem(item: OrderItem): UnknownRecord {
    throw new Error('TODO(reto): toPersistenceItem');
  }

  private invokeMapper(methodNames: readonly string[], value: unknown): unknown {
    throw new Error('TODO(reto): invokeMapper');
  }

  private isConditionalCheckFailed(error: unknown): boolean {
    throw new Error('TODO(reto): isConditionalCheckFailed');
  }

  private createVersionConflict(
    orderId: string,
    expectedVersion: number,
    currentVersion?: number,
  ): OrderVersionConflictError {
    throw new Error('TODO(reto): createVersionConflict');
  }

  private requiredString(value: unknown, field: string): string {
    throw new Error('TODO(reto): requiredString');
  }

  private requiredPositiveInteger(value: unknown, field: string): number {
    throw new Error('TODO(reto): requiredPositiveInteger');
  }

  private toFiniteNumber(value: unknown): number | null {
    throw new Error('TODO(reto): toFiniteNumber');
  }

  private calculateTotal(items: readonly OrderItem[]): number {
    throw new Error('TODO(reto): calculateTotal');
  }

  private roundMoney(value: number): number {
    throw new Error('TODO(reto): roundMoney');
  }

  private asRecord(value: unknown): UnknownRecord | null {
    throw new Error('TODO(reto): asRecord');
  }

  private static resolveTableName(): string {
    throw new Error('TODO(reto): resolveTableName');
  }
}

// === ARCHIVO: api/src/application/orders/order-deletion.service.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import type { OrderDeletionPort } from '../ports/order-deletion.port';
import type { OrderReadPort } from '../ports/order-read.port';
import type { Order, OrderStatus } from '../../domain/orders/order.model';
import { OrderNotDeletableError } from '../../domain/orders/errors/order-not-deletable.error';
import { OrderNotFoundError } from '../../domain/orders/errors/order-not-found.error';
import { OrderPersistenceError } from '../../domain/orders/errors/order-persistence.error';
import { OrderValidationError } from '../../domain/orders/errors/order-validation.error';

export class OrderDeletionService {
  private static readonly DELETABLE_STATUSES: readonly OrderStatus[] = [
    'PENDING',
    'CANCELLED',
  ];

  constructor(
    private readonly orderReadPort: OrderReadPort,
    private readonly orderDeletionPort: OrderDeletionPort,
  ) {}

  async execute(orderId: string): Promise<void> {
    throw new Error('TODO(reto): execute');
  }

  private async findOrder(orderId: string): Promise<Order | null> {
    throw new Error('TODO(reto): findOrder');
  }

  private async deleteOrder(orderId: string): Promise<void> {
    throw new Error('TODO(reto): deleteOrder');
  }

  private translateError(error: unknown, operation: string): Error {
    throw new Error('TODO(reto): translateError');
  }

  private isDomainError(error: unknown): error is Error {
    throw new Error('TODO(reto): isDomainError');
  }

  private createNotFoundError(orderId: string): OrderNotFoundError {
    throw new Error('TODO(reto): createNotFoundError');
  }

  private createNotDeletableError(order: Order): OrderNotDeletableError {
    throw new Error('TODO(reto): createNotDeletableError');
  }
}

// === ARCHIVO: api/src/acceptance/f1.test.ts ===
import { PutCommand } from '@aws-sdk/lib-dynamodb';
import { Clock } from '../application/ports/clock.port';
import { IdGenerator } from '../application/ports/id-generator.port';
import { OrderCreationPort } from '../application/ports/order-creation.port';
import { CreateOrderService } from '../application/orders/create-order.service';
import { CreateOrderInput } from '../domain/orders/create-order-input.model';
import { Order } from '../domain/orders/order.model';
import { OrderAlreadyExistsError } from '../domain/orders/errors/order-already-exists.error';
import { OrderPersistenceError } from '../domain/orders/errors/order-persistence.error';
import { OrderValidationError } from '../domain/orders/errors/order-validation.error';
import { DynamoOrderCreationAdapter } from '../infrastructure/dynamodb/dynamo-order-creation.adapter';
import { createDynamoDBDocumentClient } from '../infrastructure/dynamodb/dynamodb-document-client.provider';

type DocumentClientLike = ReturnType<typeof createDynamoDBDocumentClient>;

const FIXED_NOW = '2024-01-01T00:00:00.000Z';

function buildInput(overrides: Partial<CreateOrderInput> = {}): CreateOrderInput {
  return {
    customerId: 'customer-1',
    items: [
      { productName: 'Keyboard', quantity: 2, unitPrice: 50 },
      { productName: 'Mouse', quantity: 1, unitPrice: 25.5 },
    ],
    idempotencyKey: 'idem-1',
    ...overrides,
  };
}

function buildOrder(overrides: Partial<Order> = {}): Order {
  return {
    orderId: 'order-123',
    customerId: 'customer-1',
    items: [
      { productName: 'Keyboard', quantity: 2, unitPrice: 50 },
      { productName: 'Mouse', quantity: 1, unitPrice: 25.5 },
    ],
    total: 125.5,
    status: 'PENDING',
    version: 1,
    idempotencyKey: 'idem-1',
    createdAt: FIXED_NOW,
    updatedAt: FIXED_NOW,
    ...overrides,
  };
}

async function captureError(promise: Promise<unknown>): Promise<unknown> {
  try {
    await promise;
  } catch (error) {
    return error;
  }
  throw new Error('Se esperaba que la operación fallara.');
}

describe('CreateOrderService', () => {
  let creationPort: { create: jest.Mock };
  let idGenerator: { generate: jest.Mock };
  let clock: { now: jest.Mock };
  let service: CreateOrderService;

  beforeEach(() => {
    creationPort = { create: jest.fn().mockResolvedValue(undefined) };
    idGenerator = { generate: jest.fn().mockReturnValue('order-123') };
    clock = { now: jest.fn().mockReturnValue(new Date(FIXED_NOW)) };
    service = new CreateOrderService(
      creationPort as unknown as OrderCreationPort,
      idGenerator as unknown as IdGenerator,
      clock as unknown as Clock,
    );
  });

  it('Crea una orden válida con total calculado', async () => {
    const order = await service.execute(buildInput());

    expect(order.orderId).toBe('order-123');
    expect(order.status).toBe('PENDING');
    expect(order.version).toBe(1);
    expect(order.total).toBe(125.5);
    expect(order.createdAt).toBe(FIXED_NOW);
    expect(order.updatedAt).toBe(FIXED_NOW);
    expect(creationPort.create).toHaveBeenCalledTimes(1);
    expect(creationPort.create).toHaveBeenCalledWith(order);
  });

  it('Rechaza una orden sin ítems', async () => {
    const error = await captureError(service.execute(buildInput({ items: [] })));

    expect(error).toBeInstanceOf(OrderValidationError);
    expect(creationPort.create).not.toHaveBeenCalled();
  });

  it('Rechaza cantidades inválidas', async () => {
    const input = buildInput({ items: [{ productName: 'Keyboard', quantity: 0, unitPrice: 50 }] });

    const error = await captureError(service.execute(input));

    expect(error).toBeInstanceOf(OrderValidationError);
    expect((error as OrderValidationError).details.join(' ')).toContain('items[0]');
    expect(creationPort.create).not.toHaveBeenCalled();
  });

  it('No confirma una orden si falla la persistencia', async () => {
    const persistenceError = new OrderPersistenceError('No fue posible persistir la orden.');
    creationPort.create.mockRejectedValueOnce(persistenceError);

    const error = await captureError(service.execute(buildInput()));

    expect(error).toBe(persistenceError);
  });
});

describe('DynamoOrderCreationAdapter', () => {
  const originalTableName = process.env.ORDERS_TABLE_NAME;

  beforeEach(() => {
    process.env.ORDERS_TABLE_NAME = 'orders-test';
  });

  afterAll(() => {
    if (originalTableName === undefined) {
      delete process.env.ORDERS_TABLE_NAME;
    } else {
      process.env.ORDERS_TABLE_NAME = originalTableName;
    }
  });

  function createAdapter(send: jest.Mock): DynamoOrderCreationAdapter {
    return new DynamoOrderCreationAdapter({ send } as unknown as DocumentClientLike);
  }

  it('Persiste la orden con escritura condicional', async () => {
    const send = jest.fn().mockResolvedValue({});
    const adapter = createAdapter(send);

    await adapter.create(buildOrder());

    expect(send).toHaveBeenCalledTimes(1);
    const command = send.mock.calls[0][0];
    expect(command).toBeInstanceOf(PutCommand);
    expect(command.input.TableName).toBe('orders-test');
    expect(command.input.ConditionExpression).toBe('attribute_not_exists(orderId)');
    expect(command.input.Item).toMatchObject({
      orderId: 'order-123',
      customerId: 'customer-1',
      total: 125.5,
      status: 'PENDING',
      version: 1,
      idempotencyKey: 'idem-1',
      createdAt: FIXED_NOW,
      updatedAt: FIXED_NOW,
    });
    expect(command.input.Item.items).toEqual([
      { productName: 'Keyboard', quantity: 2, unitPrice: 50 },
      { productName: 'Mouse', quantity: 1, unitPrice: 25.5 },
    ]);
  });

  it('Traduce un duplicado sin sobrescribir', async () => {
    const conditionalError = new Error('The conditional request failed');
    conditionalError.name = 'ConditionalCheckFailedException';
    const send = jest.fn().mockRejectedValue(conditionalError);
    const adapter = createAdapter(send);

    const error = await captureError(adapter.create(buildOrder()));

    expect(error).toBeInstanceOf(OrderAlreadyExistsError);
    expect((error as OrderAlreadyExistsError).orderId).toBe('order-123');
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('Traduce una indisponibilidad de DynamoDB', async () => {
    const connectionError = new Error('connect ECONNREFUSED');
    const send = jest.fn().mockRejectedValue(connectionError);
    const adapter = createAdapter(send);

    const error = await captureError(adapter.create(buildOrder()));

    expect(error).toBeInstanceOf(OrderPersistenceError);
    expect((error as OrderPersistenceError).cause).toBe(connectionError);
  });
});

// === ARCHIVO: api/src/acceptance/f2.test.ts ===
import { GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb';
import { OrderQueryService } from '../application/orders/order-query.service';
import { OrderUpdateService } from '../application/orders/order-update.service';
import type { OrderReadPort } from '../application/ports/order-read.port';
import type { OrderUpdatePort } from '../application/ports/order-update.port';
import type { Order } from '../domain/orders/order.model';
import type { UpdateOrderInput } from '../domain/orders/update-order-input.model';
import { OrderNotFoundError } from '../domain/orders/errors/order-not-found.error';
import { OrderPersistenceError } from '../domain/orders/errors/order-persistence.error';
import { OrderValidationError } from '../domain/orders/errors/order-validation.error';
import { OrderVersionConflictError } from '../domain/orders/errors/order-version-conflict.error';
import { InvalidOrderTransitionError } from '../domain/orders/errors/invalid-order-transition.error';
import { DynamoOrderReadUpdateAdapter } from '../infrastructure/dynamodb/dynamo-order-read-update.adapter';
import type { DynamoDBDocumentClient } from '../infrastructure/dynamodb/dynamodb-document-client.provider';

function buildOrder(overrides: Partial<Order> = {}): Order {
  return {
    orderId: 'order-1',
    customerId: 'customer-1',
    items: [{ productName: 'Teclado', quantity: 2, unitPrice: 50 }],
    total: 100,
    status: 'PENDING',
    version: 3,
    idempotencyKey: 'idem-1',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

describe('OrderQueryService', () => {
  let readPort: { get: jest.Mock };
  let service: OrderQueryService;

  beforeEach(() => {
    readPort = { get: jest.fn() };
    service = new OrderQueryService(readPort as unknown as OrderReadPort);
  });

  it('Devuelve una orden existente', async () => {
    const order = buildOrder({ status: 'CONFIRMED', version: 7 });
    readPort.get.mockResolvedValue(order);

    const result = await service.get('order-1');

    expect(readPort.get).toHaveBeenCalledWith('order-1');
    expect(result).toBe(order);
    expect(result.status).toBe('CONFIRMED');
    expect(result.version).toBe(7);
  });

  it('Rechaza un identificador vacío', async () => {
    await expect(service.get('   ')).rejects.toBeInstanceOf(OrderValidationError);
    expect(readPort.get).not.toHaveBeenCalled();
  });

  it('Informa una orden inexistente', async () => {
    readPort.get.mockResolvedValue(null);

    await expect(service.get('order-ausente')).rejects.toBeInstanceOf(OrderNotFoundError);
    expect(readPort.get).toHaveBeenCalledWith('order-ausente');
  });
});

describe('OrderUpdateService', () => {
  let readPort: { get: jest.Mock };
  let updatePort: { update: jest.Mock };
  let service: OrderUpdateService;

  beforeEach(() => {
    readPort = { get: jest.fn() };
    updatePort = { update: jest.fn().mockResolvedValue(undefined) };
    service = new OrderUpdateService(
      readPort as unknown as OrderReadPort,
      updatePort as unknown as OrderUpdatePort,
    );
  });

  it('Actualiza una orden con transición y versión válidas', async () => {
    readPort.get.mockResolvedValue(buildOrder({ status: 'PENDING', version: 3 }));
    const input: UpdateOrderInput = { status: 'CONFIRMED', expectedVersion: 3 };

    const result = await service.execute('order-1', input);

    expect(updatePort.update).toHaveBeenCalledTimes(1);
    const [updatedOrder, expectedVersion] = updatePort.update.mock.calls[0];
    expect(updatedOrder).toMatchObject({
      orderId: 'order-1',
      status: 'CONFIRMED',
      version: 4,
    });
    expect(expectedVersion).toBe(3);
    expect(result).toMatchObject({ status: 'CONFIRMED', version: 4 });
  });

  it('Rechaza una transición inválida', async () => {
    readPort.get.mockResolvedValue(buildOrder({ status: 'SHIPPED', version: 3 }));
    const input: UpdateOrderInput = { status: 'PENDING', expectedVersion: 3 };

    await expect(service.execute('order-1', input)).rejects.toBeInstanceOf(
      InvalidOrderTransitionError,
    );
    expect(updatePort.update).not.toHaveBeenCalled();
  });

  it('Rechaza una versión obsoleta', async () => {
    readPort.get.mockResolvedValue(buildOrder({ status: 'PENDING', version: 3 }));
    const input: UpdateOrderInput = { status: 'CONFIRMED', expectedVersion: 2 };

    await expect(service.execute('order-1', input)).rejects.toBeInstanceOf(
      OrderVersionConflictError,
    );
    expect(updatePort.update).not.toHaveBeenCalled();
  });

  it('No actualiza una orden inexistente', async () => {
    readPort.get.mockResolvedValue(null);
    const input: UpdateOrderInput = { status: 'CONFIRMED', expectedVersion: 1 };

    await expect(service.execute('order-ausente', input)).rejects.toBeInstanceOf(
      OrderNotFoundError,
    );
    expect(updatePort.update).not.toHaveBeenCalled();
  });
});

describe('DynamoOrderReadUpdateAdapter', () => {
  const storedItem = {
    orderId: 'order-1',
    customerId: 'customer-1',
    items: [{ productName: 'Teclado', quantity: 2, unitPrice: 50 }],
    total: 100,
    status: 'PENDING',
    version: 4,
    idempotencyKey: 'idem-1',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  };

  let client: { send: jest.Mock };
  let adapter: DynamoOrderReadUpdateAdapter;

  beforeEach(() => {
    client = { send: jest.fn() };
    adapter = new DynamoOrderReadUpdateAdapter(
      client as unknown as DynamoDBDocumentClient,
    );
  });

  it('Obtiene y mapea una orden', async () => {
    client.send.mockResolvedValue({ Item: storedItem });

    const result = await adapter.get('order-1');
    const command = client.send.mock.calls[0][0] as GetCommand;

    expect(command.input.Key).toEqual({ orderId: 'order-1' });
    expect(result).toMatchObject({
      orderId: 'order-1',
      customerId: 'customer-1',
      items: [{ productName: 'Teclado', quantity: 2, unitPrice: 50 }],
      total: 100,
      status: 'PENDING',
      version: 4,
    });
  });

  it('Devuelve null cuando no hay ítem', async () => {
    client.send.mockResolvedValue({});

    await expect(adapter.get('order-ausente')).resolves.toBeNull();
  });

  it('Actualiza con condición de versión', async () => {
    client.send.mockResolvedValue({});
    const order = buildOrder({ version: 4 });

    await adapter.update(order, 3);

    expect(client.send).toHaveBeenCalledTimes(1);
    const command = client.send.mock.calls[0][0] as PutCommand;
    expect(command.input.Item).toMatchObject({ orderId: 'order-1', version: 4 });
    expect(command.input.ConditionExpression).toContain('orderId = :orderId');
    expect(command.input.ConditionExpression).toContain('version = :expectedVersion');
    expect(command.input.ExpressionAttributeValues).toMatchObject({
      ':orderId': 'order-1',
      ':expectedVersion': 3,
    });
  });

  it('Traduce una condición fallida a conflicto de versión', async () => {
    const conditionalError = new Error('La condición de versión no se cumplió.');
    conditionalError.name = 'ConditionalCheckFailedException';
    client.send.mockRejectedValue(conditionalError);

    await expect(adapter.update(buildOrder({ version: 4 }), 3)).rejects.toBeInstanceOf(
      OrderVersionConflictError,
    );
  });

  it('Traduce un fallo del cliente a error de persistencia', async () => {
    client.send.mockRejectedValue(new Error('DynamoDB no disponible'));

    await expect(adapter.get('order-1')).rejects.toBeInstanceOf(OrderPersistenceError);
    await expect(adapter.update(buildOrder({ version: 4 }), 3)).rejects.toBeInstanceOf(
      OrderPersistenceError,
    );
  });
});

// === ARCHIVO: api/src/acceptance/f3.test.ts ===
import { OrderDeletionService } from '../application/orders/order-deletion.service';
import type { OrderDeletionPort } from '../application/ports/order-deletion.port';
import type { OrderReadPort } from '../application/ports/order-read.port';
import type { Order, OrderStatus } from '../domain/orders/order.model';
import { OrderNotDeletableError } from '../domain/orders/errors/order-not-deletable.error';
import { OrderNotFoundError } from '../domain/orders/errors/order-not-found.error';
import { OrderPersistenceError } from '../domain/orders/errors/order-persistence.error';
import { OrderValidationError } from '../domain/orders/errors/order-validation.error';

function buildOrder(status: OrderStatus): Order {
  return {
    orderId: 'order-1',
    customerId: 'customer-1',
    items: [{ productName: 'Mouse', quantity: 1, unitPrice: 25 }],
    total: 25,
    status,
    version: 2,
    idempotencyKey: 'idem-delete-1',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  };
}

describe('OrderDeletionService', () => {
  let readPort: { get: jest.Mock };
  let deletionPort: { delete: jest.Mock };
  let service: OrderDeletionService;

  beforeEach(() => {
    readPort = { get: jest.fn() };
    deletionPort = { delete: jest.fn().mockResolvedValue(undefined) };
    service = new OrderDeletionService(
      readPort as unknown as OrderReadPort,
      deletionPort as unknown as OrderDeletionPort,
    );
  });

  it('Elimina una orden cancelada', async () => {
    readPort.get.mockResolvedValue(buildOrder('CANCELLED'));

    await expect(service.execute('order-1')).resolves.toBeUndefined();

    expect(readPort.get).toHaveBeenCalledWith('order-1');
    expect(deletionPort.delete).toHaveBeenCalledTimes(1);
    expect(deletionPort.delete).toHaveBeenCalledWith('order-1');
  });

  it('Rechaza un identificador vacío', async () => {
    await expect(service.execute('   ')).rejects.toBeInstanceOf(OrderValidationError);

    expect(readPort.get).not.toHaveBeenCalled();
    expect(deletionPort.delete).not.toHaveBeenCalled();
  });

  it('Informa una orden inexistente', async () => {
    readPort.get.mockResolvedValue(null);

    await expect(service.execute('order-ausente')).rejects.toBeInstanceOf(
      OrderNotFoundError,
    );

    expect(deletionPort.delete).not.toHaveBeenCalled();
  });

  it('Impide eliminar una orden enviada', async () => {
    readPort.get.mockResolvedValue(buildOrder('SHIPPED'));

    await expect(service.execute('order-1')).rejects.toBeInstanceOf(
      OrderNotDeletableError,
    );

    expect(deletionPort.delete).not.toHaveBeenCalled();
  });

  it('No informa éxito si falla la eliminación', async () => {
    readPort.get.mockResolvedValue(buildOrder('PENDING'));
    const persistenceError = new OrderPersistenceError(
      'No fue posible eliminar la orden.',
      new Error('timeout'),
    );
    deletionPort.delete.mockRejectedValue(persistenceError);

    await expect(service.execute('order-1')).rejects.toBe(persistenceError);
    expect(deletionPort.delete).toHaveBeenCalledTimes(1);
  });
});

// === ARCHIVO: api/src/domain/orders/errors/order-not-found.error.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
export interface OrderNotFoundErrorOptions {
  readonly orderId: string;
  readonly message?: string;
  readonly details?: readonly string[];
}

interface ResolvedOrderNotFoundError {
  readonly orderId: string;
  readonly message: string;
  readonly details: string[];
}

export class OrderNotFoundError extends Error {
  public static readonly CODE = 'ORDER_NOT_FOUND';

  public readonly code = OrderNotFoundError.CODE;
  public readonly orderId: string;
  public readonly details: string[];

  constructor(orderId: string, message?: string);
  constructor(orderId: string, details?: readonly string[]);
  constructor(options: OrderNotFoundErrorOptions);
  constructor(...args: unknown[]);
  constructor(...args: unknown[]) {
    const resolved = OrderNotFoundError.resolveArguments(args);
    super(resolved.message);

    this.name = 'OrderNotFoundError';
    this.orderId = resolved.orderId;
    this.details = resolved.details;
    Object.setPrototypeOf(this, new.target.prototype);
  }

  public static forOrder(...args: unknown[]): OrderNotFoundError {
    throw new Error('TODO(reto): forOrder');
  }

  public static forId(orderId: string, message?: string): OrderNotFoundError {
    return new OrderNotFoundError(orderId, message);
  }

  public static fromMessage(message: string, orderId = ''): OrderNotFoundError {
    return new OrderNotFoundError({ orderId, message });
  }

  public static from(orderId: string, message?: string): OrderNotFoundError {
    return new OrderNotFoundError(orderId, message);
  }

  public static create(...args: unknown[]): OrderNotFoundError {
    throw new Error('TODO(reto): create');
  }

  public hasDetails(): boolean {
    return this.details.length > 0;
  }

  public hasOrderIdentity(): boolean {
    return this.orderId.length > 0;
  }

  public withDetail(detail: string): OrderNotFoundError {
    return new OrderNotFoundError({
      orderId: this.orderId,
      message: this.message,
      details: [...this.details, detail],
    });
  }

  public toJSON(): Record<string, unknown> {
    return {
      code: this.code,
      message: this.message,
      orderId: this.orderId,
      details: [...this.details],
    };
  }

  public toString(): string {
    return `${this.name}: ${this.message}`;
  }

  private static resolveArguments(args: readonly unknown[]): ResolvedOrderNotFoundError {
    if (args.length === 1 && OrderNotFoundError.isOptions(args[0])) {
      const options = args[0];
      return {
        orderId: options.orderId,
        message: options.message ?? OrderNotFoundError.buildDefaultMessage(options.orderId),
        details: [...(options.details ?? [])],
      };
    }

    const strings: string[] = [];
    const details: string[] = [];

    for (const argument of args) {
      if (typeof argument === 'string') {
        strings.push(argument);
      } else if (Array.isArray(argument)) {
        details.push(...argument.filter((value): value is string => typeof value === 'string'));
      }
    }

    let orderId = '';
    let message: string | undefined;

    if (strings.length === 1) {
      if (OrderNotFoundError.looksLikeMessage(strings[0])) {
        message = strings[0];
      } else {
        orderId = strings[0];
      }
    } else if (strings.length >= 2) {
      const firstLooksLikeMessage = OrderNotFoundError.looksLikeMessage(strings[0]);
      const secondLooksLikeMessage = OrderNotFoundError.looksLikeMessage(strings[1]);

      if (firstLooksLikeMessage && !secondLooksLikeMessage) {
        message = strings[0];
        orderId = strings[1];
      } else {
        orderId = strings[0];
        message = strings[1];
      }
    }

    return {
      orderId,
      message: message ?? OrderNotFoundError.buildDefaultMessage(orderId),
      details,
    };
  }

  private static isOptions(value: unknown): value is OrderNotFoundErrorOptions {
    if (typeof value !== 'object' || value === null) {
      return false;
    }

    return typeof (value as Record<string, unknown>).orderId === 'string';
  }

  private static looksLikeMessage(value: string): boolean {
    const normalized = value.trim();
    return normalized.length > 80 || /\s/.test(normalized);
  }

  private static buildDefaultMessage(orderId: string): string {
    return orderId.length > 0
      ? `No se encontró la orden con identificador "${orderId}".`
      : 'No se encontró la orden solicitada.';
  }
}

// === ARCHIVO: api/src/domain/orders/errors/invalid-order-transition.error.ts ===
import type { OrderStatus } from '../order.model';

export interface InvalidOrderTransitionErrorOptions {
  readonly orderId?: string;
  readonly fromStatus: OrderStatus;
  readonly toStatus: OrderStatus;
  readonly allowedTransitions?: readonly OrderStatus[];
  readonly message?: string;
  readonly details?: readonly string[];
}

interface ResolvedInvalidOrderTransitionError {
  readonly orderId: string;
  readonly fromStatus: OrderStatus;
  readonly toStatus: OrderStatus;
  readonly allowedTransitions: readonly OrderStatus[];
  readonly message: string;
  readonly details: string[];
}

const ORDER_STATUS_VALUES: readonly string[] = [
  'PENDING',
  'CONFIRMED',
  'PROCESSING',
  'IN_PROGRESS',
  'PREPARING',
  'READY',
  'SHIPPED',
  'DELIVERED',
  'COMPLETED',
  'CANCELLED',
  'CANCELED',
  'REJECTED',
];

export class InvalidOrderTransitionError extends Error {
  public static readonly CODE = 'INVALID_ORDER_TRANSITION';

  public readonly code = InvalidOrderTransitionError.CODE;
  public readonly orderId: string;
  public readonly fromStatus: OrderStatus;
  public readonly toStatus: OrderStatus;
  public readonly currentStatus: OrderStatus;
  public readonly targetStatus: OrderStatus;
  public readonly from: OrderStatus;
  public readonly to: OrderStatus;
  public readonly allowedTransitions: readonly OrderStatus[];
  public readonly details: string[];

  constructor(fromStatus: OrderStatus, toStatus: OrderStatus, message?: string);
  constructor(orderId: string, fromStatus: OrderStatus, toStatus: OrderStatus, message?: string);
  constructor(
    orderId: string,
    fromStatus: OrderStatus,
    toStatus: OrderStatus,
    allowedTransitions?: readonly OrderStatus[],
    message?: string,
  );
  constructor(options: InvalidOrderTransitionErrorOptions);
  constructor(...args: unknown[]);
  constructor(...args: unknown[]) {
    const resolved = InvalidOrderTransitionError.resolveArguments(args);
    super(resolved.message);

    this.name = 'InvalidOrderTransitionError';
    this.orderId = resolved.orderId;
    this.fromStatus = resolved.fromStatus;
    this.toStatus = resolved.toStatus;
    this.currentStatus = resolved.fromStatus;
    this.targetStatus = resolved.toStatus;
    this.from = resolved.fromStatus;
    this.to = resolved.toStatus;
    this.allowedTransitions = resolved.allowedTransitions;
    this.details = resolved.details;
    Object.setPrototypeOf(this, new.target.prototype);
  }

  public static forTransition(...args: unknown[]): InvalidOrderTransitionError {
    return new InvalidOrderTransitionError(...args);
  }

  public static forOrder(...args: unknown[]): InvalidOrderTransitionError {
    return new InvalidOrderTransitionError(...args);
  }

  public static fromStatuses(...args: unknown[]): InvalidOrderTransitionError {
    return new InvalidOrderTransitionError(...args);
  }

  public static fromMessage(
    message: string,
    orderId = '',
    fromStatus = '' as OrderStatus,
    toStatus = '' as OrderStatus,
  ): InvalidOrderTransitionError {
    return new InvalidOrderTransitionError({ orderId, fromStatus, toStatus, message });
  }

  public static from(...args: unknown[]): InvalidOrderTransitionError {
    return new InvalidOrderTransitionError(...args);
  }

  public hasOrderId(): boolean {
    return this.orderId.length > 0;
  }

  public hasAllowedTransitions(): boolean {
    return this.allowedTransitions.length > 0;
  }

  public hasDetails(): boolean {
    return this.details.length > 0;
  }

  public withDetail(detail: string): InvalidOrderTransitionError {
    return new InvalidOrderTransitionError({
      orderId: this.orderId,
      fromStatus: this.fromStatus,
      toStatus: this.toStatus,
      allowedTransitions: this.allowedTransitions,
      message: this.message,
      details: [...this.details, detail],
    });
  }

  public toJSON(): Record<string, unknown> {
    return {
      code: this.code,
      message: this.message,
      orderId: this.orderId,
      fromStatus: this.fromStatus,
      toStatus: this.toStatus,
      allowedTransitions: [...this.allowedTransitions],
      details: [...this.details],
    };
  }

  public toString(): string {
    return `${this.name}: ${this.message}`;
  }

  private static resolveArguments(
    args: readonly unknown[],
  ): ResolvedInvalidOrderTransitionError {
    if (args.length === 1 && InvalidOrderTransitionError.isOptions(args[0])) {
      const options = args[0];
      return {
        orderId: options.orderId ?? '',
        fromStatus: options.fromStatus,
        toStatus: options.toStatus,
        allowedTransitions: [...(options.allowedTransitions ?? [])],
        message:
          options.message ??
          InvalidOrderTransitionError.buildDefaultMessage(
            options.orderId ?? '',
            options.fromStatus,
            options.toStatus,
          ),
        details: [...(options.details ?? [])],
      };
    }

    const statuses: OrderStatus[] = [];
    const strings: string[] = [];
    const details: string[] = [];
    let allowedTransitions: readonly OrderStatus[] = [];

    for (const argument of args) {
      if (InvalidOrderTransitionError.isOrderStatus(argument)) {
        statuses.push(argument);
      } else if (typeof argument === 'string') {
        strings.push(argument);
      } else if (Array.isArray(argument)) {
        const statusValues = argument.filter(
          (value): value is OrderStatus => InvalidOrderTransitionError.isOrderStatus(value),
        );

        if (statusValues.length > 0) {
          allowedTransitions = statusValues;
        } else {
          details.push(...argument.filter((value): value is string => typeof value === 'string'));
        }
      }
    }

    const fromStatus = statuses[0] ?? ('' as OrderStatus);
    const toStatus = statuses[1] ?? ('' as OrderStatus);
    let orderId = '';
    let message: string | undefined;

    if (strings.length === 1) {
      if (InvalidOrderTransitionError.looksLikeMessage(strings[0])) {
        message = strings[0];
      } else {
        orderId = strings[0];
      }
    } else if (strings.length >= 2) {
      const firstLooksLikeMessage = InvalidOrderTransitionError.looksLikeMessage(strings[0]);
      const secondLooksLikeMessage = InvalidOrderTransitionError.looksLikeMessage(strings[1]);

      if (firstLooksLikeMessage && !secondLooksLikeMessage) {
        message = strings[0];
        orderId = strings[1];
      } else {
        orderId = strings[0];
        message = strings[1];
      }
    }

    return {
      orderId,
      fromStatus,
      toStatus,
      allowedTransitions,
      message:
        message ??
        InvalidOrderTransitionError.buildDefaultMessage(orderId, fromStatus, toStatus),
      details,
    };
  }

  private static isOptions(value: unknown): value is InvalidOrderTransitionErrorOptions {
    if (typeof value !== 'object' || value === null) {
      return false;
    }

    const candidate = value as Record<string, unknown>;
    return (
      InvalidOrderTransitionError.isOrderStatus(candidate.fromStatus) &&
      InvalidOrderTransitionError.isOrderStatus(candidate.toStatus)
    );
  }

  private static isOrderStatus(value: unknown): value is OrderStatus {
    return typeof value === 'string' && ORDER_STATUS_VALUES.includes(value);
  }

  private static looksLikeMessage(value: string): boolean {
    const normalized = value.trim();
    return normalized.length > 80 || /\s/.test(normalized);
  }

  private static buildDefaultMessage(
    orderId: string,
    fromStatus: OrderStatus,
    toStatus: OrderStatus,
  ): string {
    const subject = orderId.length > 0 ? `La orden "${orderId}"` : 'La orden';
    const from = fromStatus || 'desconocido';
    const to = toStatus || 'desconocido';
    return `${subject} no puede cambiar del estado ${from} al estado ${to}.`;
  }
}

// === ARCHIVO: api/src/domain/orders/errors/order-version-conflict.error.ts ===
export interface OrderVersionConflictErrorOptions {
  readonly orderId: string;
  readonly expectedVersion: number;
  readonly currentVersion?: number;
  readonly message?: string;
  readonly details?: readonly string[];
}

interface ResolvedOrderVersionConflictError {
  readonly orderId: string;
  readonly expectedVersion: number;
  readonly currentVersion?: number;
  readonly message: string;
  readonly details: string[];
}

export class OrderVersionConflictError extends Error {
  public static readonly CODE = 'ORDER_VERSION_CONFLICT';

  public readonly code = OrderVersionConflictError.CODE;
  public readonly orderId: string;
  public readonly expectedVersion: number;
  public readonly currentVersion?: number;
  public readonly actualVersion?: number;
  public readonly persistedVersion?: number;
  public readonly details: string[];

  constructor(
    orderId: string,
    expectedVersion: number,
    currentVersion?: number,
    message?: string,
  );
  constructor(
    orderId: string,
    expectedVersion: number,
    currentVersion: number | undefined,
    details?: readonly string[],
  );
  constructor(
    message: string,
    orderId: string,
    expectedVersion: number,
    currentVersion?: number,
  );
  constructor(options: OrderVersionConflictErrorOptions);
  constructor(...args: unknown[]);
  constructor(...args: unknown[]) {
    const resolved = OrderVersionConflictError.resolveArguments(args);
    super(resolved.message);

    this.name = 'OrderVersionConflictError';
    this.orderId = resolved.orderId;
    this.expectedVersion = resolved.expectedVersion;
    this.currentVersion = resolved.currentVersion;
    this.actualVersion = resolved.currentVersion;
    this.persistedVersion = resolved.currentVersion;
    this.details = resolved.details;
    Object.setPrototypeOf(this, new.target.prototype);
  }

  public static forOrder(...args: unknown[]): OrderVersionConflictError {
    return new OrderVersionConflictError(...args);
  }

  public static forVersion(...args: unknown[]): OrderVersionConflictError {
    return new OrderVersionConflictError(...args);
  }

  public static forVersions(...args: unknown[]): OrderVersionConflictError {
    return new OrderVersionConflictError(...args);
  }

  public static fromMessage(
    message: string,
    orderId = '',
    expectedVersion = 0,
    currentVersion?: number,
  ): OrderVersionConflictError {
    return new OrderVersionConflictError({
      orderId,
      expectedVersion,
      currentVersion,
      message,
    });
  }

  public static from(...args: unknown[]): OrderVersionConflictError {
    return new OrderVersionConflictError(...args);
  }

  public hasCurrentVersion(): boolean {
    return this.currentVersion !== undefined;
  }

  public hasDetails(): boolean {
    return this.details.length > 0;
  }

  public withDetail(detail: string): OrderVersionConflictError {
    return new OrderVersionConflictError({
      orderId: this.orderId,
      expectedVersion: this.expectedVersion,
      currentVersion: this.currentVersion,
      message: this.message,
      details: [...this.details, detail],
    });
  }

  public toJSON(): Record<string, unknown> {
    return {
      code: this.code,
      message: this.message,
      orderId: this.orderId,
      expectedVersion: this.expectedVersion,
      currentVersion: this.currentVersion,
      details: [...this.details],
    };
  }

  public toString(): string {
    return `${this.name}: ${this.message}`;
  }

  private static resolveArguments(
    args: readonly unknown[],
  ): ResolvedOrderVersionConflictError {
    if (args.length === 1 && OrderVersionConflictError.isOptions(args[0])) {
      const options = args[0];
      return {
        orderId: options.orderId,
        expectedVersion: options.expectedVersion,
        currentVersion: options.currentVersion,
        message:
          options.message ??
          OrderVersionConflictError.buildDefaultMessage(
            options.orderId,
            options.expectedVersion,
            options.currentVersion,
          ),
        details: [...(options.details ?? [])],
      };
    }

    const numbers = args.filter(
      (argument): argument is number =>
        typeof argument === 'number' && Number.isFinite(argument),
    );
    const strings = args.filter((argument): argument is string => typeof argument === 'string');
    const details = args
      .filter((argument): argument is readonly string[] => Array.isArray(argument))
      .flatMap((values) => values.filter((value): value is string => typeof value === 'string'));

    const expectedVersion = numbers[0] ?? 0;
    const currentVersion = numbers.length > 1 ? numbers[1] : undefined;
    let orderId = '';
    let message: string | undefined;

    if (typeof args[0] === 'string' && typeof args[1] === 'number') {
      orderId = args[0];
      message = strings.find(
        (value) => value !== orderId && OrderVersionConflictError.looksLikeMessage(value),
      );
    } else if (
      typeof args[0] === 'string' &&
      typeof args[1] === 'string' &&
      typeof args[2] === 'number'
    ) {
      message = args[0];
      orderId = args[1];
    } else if (strings.length > 0) {
      orderId = strings.find((value) => !OrderVersionConflictError.looksLikeMessage(value)) ?? '';
      message = strings.find((value) => OrderVersionConflictError.looksLikeMessage(value));
    }

    return {
      orderId,
      expectedVersion,
      currentVersion,
      message:
        message ??
        OrderVersionConflictError.buildDefaultMessage(
          orderId,
          expectedVersion,
          currentVersion,
        ),
      details,
    };
  }

  private static isOptions(value: unknown): value is OrderVersionConflictErrorOptions {
    if (typeof value !== 'object' || value === null) {
      return false;
    }

    const candidate = value as Record<string, unknown>;
    return (
      typeof candidate.orderId === 'string' &&
      typeof candidate.expectedVersion === 'number'
    );
  }

  private static looksLikeMessage(value: string): boolean {
    const normalized = value.trim();
    return normalized.length > 80 || /\s/.test(normalized);
  }

  private static buildDefaultMessage(
    orderId: string,
    expectedVersion: number,
    currentVersion?: number,
  ): string {
    const subject = orderId.length > 0 ? `La orden "${orderId}"` : 'La orden';

    if (currentVersion !== undefined) {
      return `${subject} tiene la versión ${currentVersion}, pero se esperaba la versión ${expectedVersion} para actualizarla.`;
    }

    return `${subject} no coincide con la versión esperada ${expectedVersion}.`;
  }
}

// === ARCHIVO: api/src/domain/orders/errors/order-not-deletable.error.ts ===
import type { OrderStatus } from '../order.model';

export interface OrderNotDeletableErrorOptions {
  readonly orderId: string;
  readonly status: OrderStatus;
  readonly message?: string;
  readonly details?: readonly string[];
}

export interface OrderNotDeletableSubject {
  readonly orderId: string;
  readonly status: OrderStatus;
}

interface ResolvedOrderNotDeletableError {
  readonly orderId: string;
  readonly status: OrderStatus;
  readonly message: string;
  readonly details: string[];
}

const DELETABLE_STATUS_VALUES: readonly OrderStatus[] = ['PENDING', 'CANCELLED'];

export class OrderNotDeletableError extends Error {
  public static readonly CODE = 'ORDER_NOT_DELETABLE';

  public readonly code = OrderNotDeletableError.CODE;
  public readonly orderId: string;
  public readonly status: OrderStatus;
  public readonly currentStatus: OrderStatus;
  public readonly details: string[];

  constructor(orderId: string, status: OrderStatus, message?: string);
  constructor(orderId: string, status: OrderStatus, details?: readonly string[]);
  constructor(order: OrderNotDeletableSubject, message?: string);
  constructor(options: OrderNotDeletableErrorOptions);
  constructor(...args: unknown[]);
  constructor(...args: unknown[]) {
    const resolved = OrderNotDeletableError.resolveArguments(args);
    super(resolved.message);

    this.name = 'OrderNotDeletableError';
    this.orderId = resolved.orderId;
    this.status = resolved.status;
    this.currentStatus = resolved.status;
    this.details = resolved.details;
    Object.setPrototypeOf(this, new.target.prototype);
  }

  public static forOrder(...args: unknown[]): OrderNotDeletableError {
    return new OrderNotDeletableError(...args);
  }

  public static fromOrder(
    order: OrderNotDeletableSubject,
    message?: string,
  ): OrderNotDeletableError {
    return new OrderNotDeletableError({
      orderId: order.orderId,
      status: order.status,
      message,
    });
  }

  public static fromMessage(
    message: string,
    orderId = '',
    status = '' as OrderStatus,
  ): OrderNotDeletableError {
    return new OrderNotDeletableError({ orderId, status, message });
  }

  public static from(...args: unknown[]): OrderNotDeletableError {
    return new OrderNotDeletableError(...args);
  }

  public static deletableStatuses(): readonly OrderStatus[] {
    return [...DELETABLE_STATUS_VALUES];
  }

  public hasDetails(): boolean {
    return this.details.length > 0;
  }

  public hasOrderIdentity(): boolean {
    return this.orderId.length > 0;
  }

  public withDetail(detail: string): OrderNotDeletableError {
    return new OrderNotDeletableError({
      orderId: this.orderId,
      status: this.status,
      message: this.message,
      details: [...this.details, detail],
    });
  }

  public toJSON(): Record<string, unknown> {
    return {
      code: this.code,
      message: this.message,
      orderId: this.orderId,
      status: this.status,
      deletableStatuses: OrderNotDeletableError.deletableStatuses(),
      details: [...this.details],
    };
  }

  public toString(): string {
    return `${this.name}: ${this.message}`;
  }

  private static resolveArguments(
    args: readonly unknown[],
  ): ResolvedOrderNotDeletableError {
    if (args.length === 1 && OrderNotDeletableError.isOptions(args[0])) {
      const options = args[0];
      return {
        orderId: options.orderId,
        status: options.status,
        message:
          options.message ??
          OrderNotDeletableError.buildDefaultMessage(options.orderId, options.status),
        details: [...(options.details ?? [])],
      };
    }

    const strings = args.filter((argument): argument is string => typeof argument === 'string');
    const details = args
      .filter((argument): argument is readonly string[] => Array.isArray(argument))
      .flatMap((values) => values.filter((value): value is string => typeof value === 'string'));

    const status =
      (strings.find((value) => OrderNotDeletableError.isOrderStatus(value)) as
        | OrderStatus
        | undefined) ?? ('' as OrderStatus);
    const nonStatusStrings = strings.filter(
      (value) => !OrderNotDeletableError.isOrderStatus(value),
    );

    let orderId = '';
    let message: string | undefined;

    if (nonStatusStrings.length === 1) {
      if (OrderNotDeletableError.looksLikeMessage(nonStatusStrings[0])) {
        message = nonStatusStrings[0];
      } else {
        orderId = nonStatusStrings[0];
      }
    } else if (nonStatusStrings.length >= 2) {
      const firstLooksLikeMessage = OrderNotDeletableError.looksLikeMessage(
        nonStatusStrings[0],
      );
      const secondLooksLikeMessage = OrderNotDeletableError.looksLikeMessage(
        nonStatusStrings[1],
      );

      if (firstLooksLikeMessage && !secondLooksLikeMessage) {
        message = nonStatusStrings[0];
        orderId = nonStatusStrings[1];
      } else {
        orderId = nonStatusStrings[0];
        message = nonStatusStrings[1];
      }
    }

    return {
      orderId,
      status,
      message: message ?? OrderNotDeletableError.buildDefaultMessage(orderId, status),
      details,
    };
  }

  private static isOptions(value: unknown): value is OrderNotDeletableErrorOptions {
    if (typeof value !== 'object' || value === null) {
      return false;
    }

    const candidate = value as Record<string, unknown>;
    return (
      typeof candidate.orderId === 'string' &&
      OrderNotDeletableError.isOrderStatus(candidate.status)
    );
  }

  private static isOrderStatus(value: unknown): value is OrderStatus {
    return (
      typeof value === 'string' &&
      (DELETABLE_STATUS_VALUES.includes(value as OrderStatus) ||
        [
          'CONFIRMED',
          'PROCESSING',
          'IN_PROGRESS',
          'PREPARING',
          'READY',
          'SHIPPED',
          'DELIVERED',
          'COMPLETED',
          'REJECTED',
        ].includes(value))
    );
  }

  private static looksLikeMessage(value: string): boolean {
    const normalized = value.trim();
    return normalized.length > 80 || /\s/.test(normalized);
  }

  private static buildDefaultMessage(orderId: string, status: OrderStatus): string {
    const subject = orderId.length > 0 ? `La orden "${orderId}"` : 'La orden';
    const currentStatus = status || 'desconocido';
    return `${subject} no se puede eliminar porque su estado actual es ${currentStatus}. Solo las órdenes PENDING o CANCELLED admiten eliminación.`;
  }
}

// === ARCHIVO: api/src/domain/orders/errors/order-deletion-conflict.error.ts ===
export interface OrderDeletionConflictErrorOptions {
  readonly orderId?: string;
  readonly currentStatus?: string;
  readonly message?: string;
  readonly details?: readonly string[];
  readonly cause?: unknown;
}

export class OrderDeletionConflictError extends Error {
  public static readonly CODE = 'ORDER_DELETION_CONFLICT';

  private static readonly DEFAULT_MESSAGE =
    'La orden cambió durante la eliminación; vuelve a consultarla antes de reintentar.';

  public readonly code = OrderDeletionConflictError.CODE;
  public readonly orderId: string;
  public readonly currentStatus?: string;
  public readonly details: string[];
  public override readonly cause?: unknown;

  constructor(orderId: string, message?: string);
  constructor(orderId: string, details?: readonly string[]);
  constructor(options: OrderDeletionConflictErrorOptions);
  constructor(
    orderIdOrOptions: string | OrderDeletionConflictErrorOptions,
    messageOrDetails?: string | readonly string[],
  ) {
    const options = OrderDeletionConflictError.resolveArguments(
      orderIdOrOptions,
      messageOrDetails,
    );
    const orderId = options.orderId?.trim() ?? '';
    const details = OrderDeletionConflictError.normalizeDetails(options.details);

    super(OrderDeletionConflictError.resolveMessage(orderId, options.message));

    Object.setPrototypeOf(this, OrderDeletionConflictError.prototype);
    this.name = 'OrderDeletionConflictError';
    this.orderId = orderId;
    this.currentStatus = options.currentStatus?.trim() || undefined;
    this.details = details;
    this.cause = options.cause;
  }

  public static forOrder(
    orderId: string,
    message?: string,
  ): OrderDeletionConflictError {
    return new OrderDeletionConflictError(orderId, message);
  }

  public static from(
    cause: unknown,
    orderId: string,
    currentStatus?: string,
  ): OrderDeletionConflictError {
    return new OrderDeletionConflictError({
      orderId,
      currentStatus,
      cause,
    });
  }

  public hasOrderId(): boolean {
    return this.orderId.length > 0;
  }

  public hasCurrentStatus(): boolean {
    return this.currentStatus !== undefined;
  }

  public hasDetails(): boolean {
    return this.details.length > 0;
  }

  public withDetail(detail: string): OrderDeletionConflictError {
    return new OrderDeletionConflictError({
      orderId: this.orderId,
      currentStatus: this.currentStatus,
      message: this.message,
      details: [...this.details, detail],
      cause: this.cause,
    });
  }

  public toJSON(): Record<string, unknown> {
    return {
      code: this.code,
      message: this.message,
      orderId: this.orderId,
      currentStatus: this.currentStatus,
      details: [...this.details],
    };
  }

  public toString(): string {
    return `[${this.code}] ${this.message}`;
  }

  private static resolveArguments(
    orderIdOrOptions: string | OrderDeletionConflictErrorOptions,
    messageOrDetails?: string | readonly string[],
  ): OrderDeletionConflictErrorOptions {
    if (typeof orderIdOrOptions !== 'string') {
      return orderIdOrOptions;
    }

    if (typeof messageOrDetails === 'string') {
      return { orderId: orderIdOrOptions, message: messageOrDetails };
    }

    return { orderId: orderIdOrOptions, details: messageOrDetails };
  }

  private static resolveMessage(orderId: string, message?: string): string {
    const normalizedMessage = message?.trim();

    if (normalizedMessage) {
      return normalizedMessage;
    }

    if (orderId.length > 0) {
      return `La orden '${orderId}' cambió durante la eliminación; vuelve a consultarla antes de reintentar.`;
    }

    return OrderDeletionConflictError.DEFAULT_MESSAGE;
  }

  private static normalizeDetails(details?: readonly string[]): string[] {
    if (!Array.isArray(details)) {
      return [];
    }

    return details
      .filter((detail): detail is string => typeof detail === 'string')
      .map((detail) => detail.trim())
      .filter((detail) => detail.length > 0);
  }
}

// === ARCHIVO: api/src/application/ports/order-creation.port.ts ===
import { Order } from '../../domain/orders/order.model';

export const ORDER_CREATION_PORT = Symbol('ORDER_CREATION_PORT');

export interface OrderCreationPort {
  create(order: Order): Promise<void>;
}

// === ARCHIVO: api/src/application/ports/order-read.port.ts ===
import { Order } from '../../domain/orders/order.model';

export const ORDER_READ_PORT = Symbol('ORDER_READ_PORT');

export interface OrderReadPort {
  get(orderId: string): Promise<Order | null>;
}

// === ARCHIVO: api/src/application/ports/order-update.port.ts ===
import { Order } from '../../domain/orders/order.model';

export const ORDER_UPDATE_PORT = Symbol('ORDER_UPDATE_PORT');

export interface OrderUpdatePort {
  update(order: Order, expectedVersion: number): Promise<void>;
}

// === ARCHIVO: api/src/application/ports/order-deletion.port.ts ===
/**
 * Puerto de salida para la eliminación condicional de órdenes.
 *
 * El núcleo decide si una orden puede eliminarse; el adaptador únicamente
 * ejecuta la operación atómica y reporta cualquier conflicto de persistencia.
 */
export interface OrderDeletionPort {
  /**
   * Elimina la orden identificada por orderId.
   *
   * La implementación debe condicionar el borrado a la existencia del ítem y
   * lanzar un error de infraestructura o de dominio cuando la condición no se
   * cumpla. Nunca debe interpretar una condición fallida como un borrado
   * exitoso.
   */
  delete(orderId: string): Promise<void>;
}

/** Token de inyección del puerto de eliminación. */
export const ORDER_DELETION_PORT = Symbol('ORDER_DELETION_PORT');

/** Alias explícitos para mantener un único token compartido por la aplicación. */
export const ORDER_DELETION_PORT_TOKEN = ORDER_DELETION_PORT;
export const ORDER_DELETER = ORDER_DELETION_PORT;

// === ARCHIVO: api/src/application/ports/order-list.port.ts ===
import { Order } from '../../domain/orders/order.model';

/** Cantidad de órdenes sugerida cuando el consumidor no indica un límite. */
export const DEFAULT_ORDER_LIST_LIMIT = 20;

/** Límite superior para evitar lecturas paginadas excesivamente grandes. */
export const MAX_ORDER_LIST_LIMIT = 100;

/**
 * Página de órdenes devuelta por una consulta de lectura.
 *
 * nextToken es opaco para el núcleo: solo debe interpretarse por el adaptador
 * que lo emitió y devolverse sin modificaciones en la siguiente solicitud.
 */
export interface OrderListPage {
  orders: Order[];
  nextToken?: string;
}

/** Nombre alternativo útil para consumidores que describen la página como resultado. */
export type OrderListResult = OrderListPage;

/** Criterios opcionales para transportar la paginación sin acoplar el puerto a HTTP. */
export interface OrderListCriteria {
  limit?: number;
  nextToken?: string;
}

/**
 * Puerto de lectura paginada de órdenes.
 *
 * El adaptador debe devolver como máximo limit elementos y un nextToken cuando
 * existan más resultados. La ausencia de nextToken indica el final del
 * recorrido. Los fallos de infraestructura se propagan y nunca se convierten
 * en una página vacía.
 */
export interface OrderListPort {
  list(limit?: number, nextToken?: string): Promise<OrderListPage>;
}

/** Token de inyección del puerto de listado. */
export const ORDER_LIST_PORT = Symbol('ORDER_LIST_PORT');

/** Alias explícitos para mantener un único token compartido por la aplicación. */
export const ORDER_LIST_PORT_TOKEN = ORDER_LIST_PORT;
export const ORDER_LIST_READER = ORDER_LIST_PORT;

// === ARCHIVO: api/src/application/ports/id-generator.port.ts ===
/**
 * Puerto para generar la identidad pública de una orden.
 *
 * La generación aleatoria cubre altas sin una clave reutilizable. Cuando se
 * dispone de una clave de idempotencia, generateFromIdempotencyKey debe
 * producir siempre la misma identidad para que los reintentos no creen órdenes
 * distintas.
 */
export interface IdGenerator {
  /**
   * Genera una identidad nueva. Si se suministra una clave de idempotencia,
   * la implementación puede derivar la identidad de forma determinista.
   */
  generate(idempotencyKey?: string): string;

  /** Deriva una identidad estable a partir de una clave de idempotencia válida. */
  generateFromIdempotencyKey(idempotencyKey: string): string;
}

/** Token de inyección del generador de identidades. */
export const ID_GENERATOR = Symbol('ID_GENERATOR');

/** Alias explícitos para mantener un único token compartido por la aplicación. */
export const ID_GENERATOR_PORT = ID_GENERATOR;
export const ID_GENERATOR_TOKEN = ID_GENERATOR;

// === ARCHIVO: api/src/application/ports/clock.port.ts ===
/**
 * Puerto de tiempo del núcleo.
 *
 * Las marcas temporales se expresan como cadenas ISO-8601 para que el modelo
 * de órdenes no dependa del reloj del sistema ni de objetos Date mutables.
 */
export interface Clock {
  /** Devuelve el instante actual en formato ISO-8601 UTC. */
  now(): string;
}

/** Token de inyección del reloj de la aplicación. */
export const CLOCK = Symbol('CLOCK');

/** Alias explícitos para mantener un único token compartido por la aplicación. */
export const CLOCK_PORT = CLOCK;
export const CLOCK_TOKEN = CLOCK;

// === ARCHIVO: api/src/application/ports/cache.port.ts ===
/**
 * Puerto de salida para la caché de lecturas del agregado de órdenes.
 *
 * El núcleo de aplicación depende de esta abstracción y nunca de una
 * implementación concreta: la caché puede residir en memoria, en Redis o en
 * cualquier otro almacén sin modificar los casos de uso.
 *
 * Un valor ausente se representa con `null`. Las ausencias de órdenes y los
 * errores de infraestructura no deben almacenarse como entradas válidas.
 */
export abstract class CachePort {
  /**
   * Recupera un valor previamente almacenado.
   *
   * @param key Clave estable que identifica la lectura cacheada.
   * @returns El valor tipado o `null` cuando no existe una entrada vigente.
   */
  abstract get<T>(key: string): Promise<T | null>;

  /**
   * Almacena un valor serializable durante un tiempo de vida acotado.
   *
   * @param key Clave bajo la cual se publica la entrada.
   * @param value Valor del dominio que se desea reutilizar en lecturas.
   * @param ttlSeconds Tiempo de vida en segundos; el adaptador puede aplicar
   * su valor predeterminado cuando no se indica.
   */
  abstract set<T>(key: string, value: T, ttlSeconds?: number): Promise<void>;

  /**
   * Invalida una entrada después de una escritura confirmada.
   *
   * La operación debe ser idempotente: invalidar una clave inexistente no
   * representa un error para el caso de uso.
   *
   * @param key Clave que dejó de representar el estado vigente.
   */
  abstract invalidate(key: string): Promise<void>;
}

/**
 * Tiempo de vida predeterminado para lecturas de órdenes, expresado en
 * segundos. Los adaptadores pueden sobrescribirlo mediante configuración.
 */
export const DEFAULT_CACHE_TTL_SECONDS = 30;

/**
 * Token de inyección para los módulos que prefieren referenciar el puerto
 * mediante una constante en lugar de usar directamente la clase abstracta.
 */
export const CACHE_PORT = CachePort;

// === ARCHIVO: api/src/application/orders/order-read-cache.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Order } from '../../domain/orders/order.model';
import { CachePort } from '../ports/cache.port';
import { OrderReadPort } from '../ports/order-read.port';

/**
 * Opciones del decorador de lectura cacheada.
 * `now` permite inyectar un reloj en pruebas para hacer determinista la expiración.
 */
export interface OrderReadCacheOptions {
  readonly ttlSeconds?: number;
  readonly keyPrefix?: string;
  readonly now?: () => number;
}

interface OrderCacheEnvelope {
  readonly value: Order;
  readonly expiresAt: number;
}

type CacheGetMethod = (key: string) => Promise<unknown>;
type CacheSetMethod = (key: string, value: unknown, ttlSeconds: number) => Promise<unknown>;
type CacheDeleteMethod = (key: string) => Promise<unknown>;

const DEFAULT_TTL_SECONDS = 30;
const MAX_TTL_SECONDS = 24 * 60 * 60;
const DEFAULT_KEY_PREFIX = 'orders:read';

/**
 * Decorador read-through de OrderReadPort.
 *
 * La caché es una optimización, nunca una dependencia dura: cualquier fallo al leer,
 * escribir o invalidar se absorbe y el flujo continúa contra la fuente real. Además,
 * el decorador aplica su propio TTL mediante un sobre con fecha de expiración, de
 * modo que una caché que ignore el TTL del puerto no sirva datos vencidos.
 *
 * Por convención del reto no se cachean ausencias (null) ni errores: una orden que
 * todavía no existe no debe quedar "pegada" como inexistente durante el TTL.
 */
export class OrderReadCache implements OrderReadPort {
  private readonly ttlSeconds: number;
  private readonly keyPrefix: string;
  private readonly now: () => number;

  constructor(
    private readonly delegate: OrderReadPort,
    private readonly cache: CachePort,
    options: OrderReadCacheOptions = {},
  ) {
    if (!delegate || typeof delegate.get !== 'function') {
      throw new Error('OrderReadCache requiere un OrderReadPort que exponga get(orderId).');
    }
    this.ttlSeconds = normalizeTtl(options.ttlSeconds);
    this.keyPrefix = normalizePrefix(options.keyPrefix);
    this.now = typeof options.now === 'function' ? options.now : () => Date.now();
  }

  async get(orderId: string): Promise<Order | null> {
    throw new Error('TODO(reto): get');
  }

  async getOrder(orderId: string): Promise<Order | null> {
    return this.get(orderId);
  }

  /** Invalida una orden puntual después de una mutación confirmada. */
  async invalidate(orderId: string): Promise<void> {
    const normalizedId = normalizeOrderId(orderId);
    if (normalizedId.length === 0) {
      return;
    }
    await this.removeFromCache(this.keyFor(normalizedId));
  }

  /** Invalida varias órdenes deduplicando claves. */
  async invalidateMany(orderIds: readonly string[]): Promise<void> {
    if (!Array.isArray(orderIds) || orderIds.length === 0) {
      return;
    }
    const unique = new Set(
      orderIds.map(normalizeOrderId).filter((id) => id.length > 0),
    );
    for (const orderId of unique) {
      await this.removeFromCache(this.keyFor(orderId));
    }
  }

  /** Precarga una orden conocida (por ejemplo, recién creada o actualizada). */
  async prime(order: Order): Promise<void> {
    if (!isCacheableOrder(order)) {
      return;
    }
    await this.writeToCache(this.keyFor(order.orderId), order);
  }

  keyFor(orderId: string): string {
    return `${this.keyPrefix}:${orderId}`;
  }

  private async readFromCache(key: string): Promise<Order | null> {
    const getter = this.resolveCacheMethod<CacheGetMethod>(['get', 'read']);
    if (!getter) {
      return null;
    }
    try {
      const raw = await getter(key);
      return this.unwrap(raw);
    } catch {
      return null;
    }
  }

  private async writeToCache(key: string, order: Order): Promise<void> {
    const setter = this.resolveCacheMethod<CacheSetMethod>(['set', 'put', 'write']);
    if (!setter) {
      return;
    }
    const envelope: OrderCacheEnvelope = {
      value: order,
      expiresAt: this.now() + this.ttlSeconds * 1000,
    };
    try {
      await setter(key, envelope, this.ttlSeconds);
    } catch {
      // Degradación segura: si la caché falla, la lectura ya se resolvió en la fuente.
    }
  }

  private async removeFromCache(key: string): Promise<void> {
    const remover = this.resolveCacheMethod<CacheDeleteMethod>([
      'delete',
      'del',
      'remove',
      'evict',
    ]);
    if (!remover) {
      return;
    }
    try {
      await remover(key);
    } catch {
      // La invalidación es best-effort; el TTL limita la vida del dato stale.
    }
  }

  private resolveCacheMethod<T extends (...args: any[]) => any>(
    names: readonly string[],
  ): T | null {
    const target = this.cache as unknown as Record<string, unknown>;
    if (!target) {
      return null;
    }
    for (const name of names) {
      const candidate = target[name];
      if (typeof candidate === 'function') {
        return (candidate as T).bind(this.cache);
      }
    }
    return null;
  }

  private unwrap(raw: unknown): Order | null {
    if (raw === null || raw === undefined) {
      return null;
    }
    if (isEnvelope(raw)) {
      if (raw.expiresAt <= this.now()) {
        return null;
      }
      return isCacheableOrder(raw.value) ? raw.value : null;
    }
    return isCacheableOrder(raw) ? raw : null;
  }
}

function normalizeTtl(value: number | undefined): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
    return DEFAULT_TTL_SECONDS;
  }
  return Math.min(Math.floor(value), MAX_TTL_SECONDS);
}

function normalizePrefix(value: string | undefined): string {
  const trimmed = typeof value === 'string' ? value.trim() : '';
  if (trimmed.length === 0) {
    return DEFAULT_KEY_PREFIX;
  }
  return trimmed.replace(/:+$/, '');
}

function normalizeOrderId(orderId: string): string {
  return typeof orderId === 'string' ? orderId.trim() : '';
}

function isEnvelope(value: unknown): value is OrderCacheEnvelope {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Partial<OrderCacheEnvelope>;
  return typeof candidate.expiresAt === 'number' && 'value' in candidate;
}

function isCacheableOrder(value: unknown): value is Order {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Partial<Order>;
  return (
    typeof candidate.orderId === 'string' &&
    candidate.orderId.trim().length > 0 &&
    typeof candidate.customerId === 'string' &&
    Array.isArray(candidate.items) &&
    typeof candidate.total === 'number' &&
    typeof candidate.status === 'string' &&
    typeof candidate.version === 'number'
  );
}

// === ARCHIVO: api/src/application/orders/order-list.service.ts ===
import { Order } from '../../domain/orders/order.model';
import { OrderPersistenceError } from '../../domain/orders/errors/order-persistence.error';
import { OrderListPort } from '../ports/order-list.port';

/** Página de órdenes ya normalizada para la vista principal. */
export interface OrderListPage {
  readonly orders: Order[];
  readonly nextToken?: string;
}

/**
 * Caso de uso complementario de lectura paginada.
 *
 * Centraliza las reglas que no pertenecen a la capa HTTP ni al adaptador:
 * tamaño de página por defecto, tope duro para proteger la tabla, normalización
 * del token de continuación y traducción de fallos de infraestructura a un
 * error de aplicación estable. La vista solo recibe órdenes de dominio.
 *
 * La creación, lectura, actualización y borrado viven en sus propios casos de uso;
 * este servicio solo gobierna la paginación del listado.
 */
export class OrderListService {
  public static readonly DEFAULT_PAGE_SIZE = 20;
  public static readonly MAX_PAGE_SIZE = 100;

  private static readonly LIST_OPERATION = 'listOrders';

  constructor(private readonly orderListPort: OrderListPort) {
    if (!orderListPort) {
      throw new OrderPersistenceError(
        OrderListService.LIST_OPERATION,
        'El puerto de listado de órdenes es obligatorio.',
      );
    }
  }

  async list(limit?: number, nextToken?: string): Promise<OrderListPage> {
    const normalizedLimit = this.normalizeLimit(limit);
    const normalizedToken = normalizeToken(nextToken);
    try {
      const rawPage = await this.orderListPort.list(normalizedLimit, normalizedToken);
      return this.toPage(rawPage);
    } catch (error) {
      if (error instanceof OrderPersistenceError) {
        throw error;
      }
      throw OrderPersistenceError.from(error, OrderListService.LIST_OPERATION);
    }
  }

  private normalizeLimit(limit?: number): number {
    if (typeof limit !== 'number' || !Number.isFinite(limit)) {
      return OrderListService.DEFAULT_PAGE_SIZE;
    }
    const integer = Math.floor(limit);
    if (integer < 1) {
      return OrderListService.DEFAULT_PAGE_SIZE;
    }
    return Math.min(integer, OrderListService.MAX_PAGE_SIZE);
  }

  private toPage(raw: unknown): OrderListPage {
    if (!isRecord(raw)) {
      return { orders: [] };
    }
    const rawOrders = Array.isArray(raw.orders) ? raw.orders : [];
    const orders = rawOrders.filter(isOrder);
    const nextToken = normalizeToken(
      typeof raw.nextToken === 'string' ? raw.nextToken : undefined,
    );
    return nextToken ? { orders, nextToken } : { orders };
  }
}

function normalizeToken(value: string | undefined): string | undefined {
  if (typeof value !== 'string') {
    return undefined;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isOrder(value: unknown): value is Order {
  if (!isRecord(value)) {
    return false;
  }
  return (
    typeof value.orderId === 'string' &&
    typeof value.customerId === 'string' &&
    Array.isArray(value.items) &&
    typeof value.total === 'number' &&
    typeof value.status === 'string' &&
    typeof value.version === 'number'
  );
}

// === ARCHIVO: api/src/shared/system-clock.ts ===
import { Injectable } from '@nestjs/common';
import { Clock } from '../application/ports/clock.port';

/**
 * Reloj del sistema para los casos de uso que necesitan marcas de tiempo.
 * Se mantiene detrás del puerto Clock para que las pruebas puedan sustituirlo
 * por un reloj determinista sin modificar el núcleo de la aplicación.
 */
@Injectable()
export class SystemClock implements Clock {
  now(): any {
    return new Date();
  }

  nowIso(): string {
    return new Date().toISOString();
  }

  nowIsoString(): string {
    return this.nowIso();
  }

  epochMillis(): number {
    return Date.now();
  }

  elapsedMillisSince(instant: Date | string | number): number {
    const startedAt = instant instanceof Date ? instant.getTime() : new Date(instant).getTime();
    if (!Number.isFinite(startedAt)) {
      return 0;
    }
    return Math.max(0, Date.now() - startedAt);
  }

  isExpired(expiresAt: Date | string | number, reference: Date = new Date()): boolean {
    const expiration = expiresAt instanceof Date ? expiresAt.getTime() : new Date(expiresAt).getTime();
    if (!Number.isFinite(expiration)) {
      return true;
    }
    return expiration <= reference.getTime();
  }
}

export { SystemClock as SystemClockAdapter };

// === ARCHIVO: api/src/infrastructure/cache/in-memory-cache.adapter.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Inject, Injectable, Optional } from '@nestjs/common';
import { CachePort } from '../../application/ports/cache.port';

export const IN_MEMORY_CACHE_OPTIONS = Symbol('IN_MEMORY_CACHE_OPTIONS');

export interface InMemoryCacheOptions {
  readonly defaultTtlSeconds?: number;
  readonly ttlSeconds?: number;
  readonly maxEntries?: number;
  readonly enabled?: boolean;
  readonly cloneValues?: boolean;
  readonly now?: () => number;
  readonly failOnGet?: boolean;
  readonly failOnSet?: boolean;
}

interface CacheEntry {
  readonly value: unknown;
  readonly expiresAt: number;
}

export interface InMemoryCacheStats {
  readonly entries: number;
  readonly expiredEntries: number;
  readonly enabled: boolean;
}

/**
 * Caché local con expiración perezosa. No abre temporizadores ni sockets, por
 * lo que puede utilizarse en pruebas y durante el arranque sin dejar handles
 * activos. Un TTL menor o igual que cero deshabilita el almacenamiento.
 */
@Injectable()
export class InMemoryCacheAdapter implements CachePort {
  private readonly entries = new Map<string, CacheEntry>();
  private defaultTtlSeconds: number;
  private maxEntries: number;
  private enabled: boolean;
  private cloneValues: boolean;
  private failOnGet: boolean;
  private failOnSet: boolean;
  private readonly nowProvider: () => number;

  constructor(
    @Optional()
    @Inject(IN_MEMORY_CACHE_OPTIONS)
    options: InMemoryCacheOptions = {},
  ) {
    this.defaultTtlSeconds = this.normalizeTtl(options.defaultTtlSeconds ?? options.ttlSeconds ?? 60);
    this.maxEntries = this.normalizeMaxEntries(options.maxEntries ?? 1000);
    this.enabled = options.enabled ?? true;
    this.cloneValues = options.cloneValues ?? false;
    this.failOnGet = options.failOnGet ?? false;
    this.failOnSet = options.failOnSet ?? false;
    this.nowProvider = options.now ?? (() => Date.now());
  }

  async get<T = unknown>(key: string): Promise<any> {
    throw new Error('TODO(reto): get');
  }

  async set<T = unknown>(key: string, value: T, ttlSeconds?: number): Promise<any> {
    this.ensureAvailable('set');
    if (!key) {
      return;
    }

    if (!this.enabled || value === null || value === undefined) {
      this.entries.delete(key);
      return;
    }

    const ttl = this.normalizeTtl(ttlSeconds ?? this.defaultTtlSeconds);
    if (ttl <= 0 || this.maxEntries <= 0) {
      this.entries.delete(key);
      return;
    }

    const expiresAt = this.currentTime() + ttl * 1000;
    this.entries.delete(key);
    this.entries.set(key, { value: this.copy(value), expiresAt });
    this.evictExpired();
    this.evictOverflow();
  }

  async delete(key: string): Promise<any> {
    return this.entries.delete(key);
  }

  async del(key: string): Promise<any> {
    return this.delete(key);
  }

  async remove(key: string): Promise<any> {
    return this.delete(key);
  }

  async clear(): Promise<any> {
    this.entries.clear();
  }

  async has(key: string): Promise<any> {
    if (!this.enabled) {
      return false;
    }
    const entry = this.entries.get(key);
    if (!entry) {
      return false;
    }
    if (entry.expiresAt <= this.currentTime()) {
      this.entries.delete(key);
      return false;
    }
    return true;
  }

  async deleteByPrefix(prefix: string): Promise<any> {
    if (!prefix) {
      const removed = this.entries.size;
      this.entries.clear();
      return removed;
    }

    let removed = 0;
    for (const key of this.entries.keys()) {
      if (key.startsWith(prefix)) {
        this.entries.delete(key);
        removed += 1;
      }
    }
    return removed;
  }

  async invalidate(keyOrPrefix: string): Promise<any> {
    return this.delete(keyOrPrefix);
  }

  async invalidateByPrefix(prefix: string): Promise<any> {
    return this.deleteByPrefix(prefix);
  }

  async clearByPrefix(prefix: string): Promise<any> {
    return this.deleteByPrefix(prefix);
  }

  async getOrSet<T = unknown>(
    key: string,
    loader: () => Promise<T> | T,
    ttlSeconds?: number,
  ): Promise<T> {
    const cached = await this.get<T>(key);
    if (cached !== null && cached !== undefined) {
      return cached as T;
    }

    const loaded = await loader();
    await this.set(key, loaded, ttlSeconds);
    return loaded;
  }

  async remember<T = unknown>(
    key: string,
    loader: () => Promise<T> | T,
    ttlSeconds?: number,
  ): Promise<T> {
    return this.getOrSet(key, loader, ttlSeconds);
  }

  async keys(): Promise<string[]> {
    this.evictExpired();
    return [...this.entries.keys()];
  }

  async size(): Promise<any> {
    this.evictExpired();
    return this.entries.size;
  }

  async stats(): Promise<InMemoryCacheStats> {
    const before = this.entries.size;
    this.evictExpired();
    return {
      entries: this.entries.size,
      expiredEntries: before - this.entries.size,
      enabled: this.enabled,
    };
  }

  configure(options: Partial<InMemoryCacheOptions>): void {
    if (options.defaultTtlSeconds !== undefined || options.ttlSeconds !== undefined) {
      this.defaultTtlSeconds = this.normalizeTtl(
        options.defaultTtlSeconds ?? options.ttlSeconds ?? this.defaultTtlSeconds,
      );
    }
    if (options.maxEntries !== undefined) {
      this.maxEntries = this.normalizeMaxEntries(options.maxEntries);
    }
    if (options.enabled !== undefined) {
      this.enabled = options.enabled;
    }
    if (options.cloneValues !== undefined) {
      this.cloneValues = options.cloneValues;
    }
    if (options.failOnGet !== undefined) {
      this.failOnGet = options.failOnGet;
    }
    if (options.failOnSet !== undefined) {
      this.failOnSet = options.failOnSet;
    }
    this.evictExpired();
    this.evictOverflow();
  }

  private ensureAvailable(operation: 'get' | 'set'): void {
    if ((operation === 'get' && this.failOnGet) || (operation === 'set' && this.failOnSet)) {
      throw new Error(`In-memory cache ${operation} failure requested by test configuration.`);
    }
  }

  private currentTime(): number {
    const value = this.nowProvider();
    return Number.isFinite(value) ? value : Date.now();
  }

  private normalizeTtl(value: number): number {
    if (!Number.isFinite(value)) {
      return 60;
    }
    return Math.max(0, value);
  }

  private normalizeMaxEntries(value: number): number {
    if (!Number.isFinite(value)) {
      return 1000;
    }
    return Math.max(0, Math.floor(value));
  }

  private evictExpired(): void {
    const now = this.currentTime();
    for (const [key, entry] of this.entries) {
      if (entry.expiresAt <= now) {
        this.entries.delete(key);
      }
    }
  }

  private evictOverflow(): void {
    while (this.entries.size > this.maxEntries) {
      const oldestKey = this.entries.keys().next().value as string | undefined;
      if (oldestKey === undefined) {
        return;
      }
      this.entries.delete(oldestKey);
    }
  }

  private copy<T>(value: T): T {
    if (!this.cloneValues || value === null || typeof value !== 'object') {
      return value;
    }
    if (value instanceof Date) {
      return new Date(value.getTime()) as T;
    }
    if (Array.isArray(value)) {
      return value.map((item) => this.copy(item)) as T;
    }
    return { ...(value as Record<string, unknown>) } as T;
  }
}

export { InMemoryCacheAdapter as InMemoryCache };

// === ARCHIVO: api/src/app/app.config.ts ===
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

// === ARCHIVO: api/src/infrastructure/dynamodb/dynamodb-document-client.provider.ts ===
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

// === ARCHIVO: api/src/infrastructure/dynamodb/order-item.mapper.ts ===
import type { Order, OrderItem, OrderStatus } from '../../domain/orders/order.model';
import { OrderPersistenceError } from '../../domain/orders/errors/order-persistence.error';

export interface DynamoOrderItemLine {
  productName: string;
  quantity: number;
  unitPrice: number;
}

export interface DynamoOrderItemRecord {
  orderId: string;
  customerId: string;
  items: DynamoOrderItemLine[];
  total: number;
  status: OrderStatus;
  version: number;
  idempotencyKey?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Traduce entre el modelo de orden del dominio y el ítem almacenado en DynamoDB.
 * Tolera alias de atributos y valores de bajo nivel para poder leer ítems escritos
 * por versiones anteriores del adaptador sin acoplar el dominio al SDK.
 */
export class OrderItemMapper {
  private static readonly DEFAULT_STATUS: OrderStatus = 'PENDING';
  private static readonly DEFAULT_VERSION = 1;

  public toOrder(value: unknown): Order {
    const record = this.asRecord(value);
    if (!record) {
      throw this.invalid('order');
    }

    const orderId = this.requiredString(
      record.orderId ?? record.order_id ?? record.pk ?? record.id,
      'orderId',
    );
    const customerId = this.requiredString(
      record.customerId ?? record.customer_id ?? record.customer,
      'customerId',
    );

    const rawItems = record.items ?? record.orderItems ?? record.order_items ?? record.lines;
    const items =
      rawItems === undefined || rawItems === null
        ? this.toLegacyItems(record)
        : this.toOrderItems(rawItems);

    const createdAt = this.normalizeDate(
      record.createdAt ?? record.created_at,
      'createdAt',
      new Date(0).toISOString(),
    );
    const updatedAt = this.normalizeDate(
      record.updatedAt ?? record.updated_at ?? record.createdAt ?? record.created_at,
      'updatedAt',
      createdAt,
    );
    const total = this.toFiniteNumber(record.total);
    const idempotencyKey = this.optionalString(
      record.idempotencyKey ?? record.idempotency_key,
    );

    return {
      orderId,
      customerId,
      items,
      total: total === null ? this.calculateTotal(items) : this.roundMoney(total),
      status: this.normalizeStatus(record.status ?? record.state ?? record.orderStatus),
      version: this.toPositiveInteger(
        record.version,
        'version',
        OrderItemMapper.DEFAULT_VERSION,
      ),
      ...(idempotencyKey ? { idempotencyKey } : {}),
      createdAt,
      updatedAt,
    };
  }

  public toItem(value: unknown): Record<string, unknown> {
    const order = this.toOrder(value);
    const item: Record<string, unknown> = {
      orderId: order.orderId,
      customerId: order.customerId,
      items: order.items.map((orderItem) => this.toPersistenceItem(orderItem)),
      total: this.roundMoney(order.total),
      status: order.status,
      version: order.version,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
    };

    if (order.idempotencyKey) {
      item.idempotencyKey = order.idempotencyKey;
    }

    return item;
  }

  public toDomainItem(value: unknown): OrderItem {
    const record = this.asRecord(value);
    if (!record) {
      throw this.invalid('items');
    }

    const productName = this.requiredString(
      record.productName ?? record.product_name ?? record.name ?? record.product,
      'productName',
    );
    const quantity = this.toPositiveInteger(
      record.quantity ?? record.qty ?? record.units,
      'quantity',
    );
    const unitPrice = this.toFiniteNumber(
      record.unitPrice ?? record.unit_price ?? record.price,
    );

    if (unitPrice === null || unitPrice < 0) {
      throw this.invalid('unitPrice');
    }

    return {
      productName,
      quantity,
      unitPrice: this.roundMoney(unitPrice),
    };
  }

  public toPersistenceItem(value: unknown): Record<string, unknown> {
    const item = this.toDomainItem(value);
    return {
      productName: item.productName,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
    };
  }

  public toDomain(value: unknown): Order {
    return this.toOrder(value);
  }

  public toPersistence(value: unknown): Record<string, unknown> {
    return this.toItem(value);
  }

  public toDomainOrder(value: unknown): Order {
    return this.toOrder(value);
  }

  public toPersistenceOrder(value: unknown): Record<string, unknown> {
    return this.toItem(value);
  }

  public fromItem(value: unknown): Order {
    return this.toOrder(value);
  }

  public fromDynamoItem(value: unknown): Order {
    return this.toOrder(value);
  }

  public toDynamoItem(value: unknown): Record<string, unknown> {
    const record = this.asRecord(value);
    if (record && (record.items !== undefined || record.customerId !== undefined)) {
      return this.toItem(record);
    }
    return this.toPersistenceItem(value);
  }

  public toDynamoOrderItem(value: unknown): Record<string, unknown> {
    return this.toPersistenceItem(value);
  }

  public toOrderItem(value: unknown): OrderItem {
    return this.toDomainItem(value);
  }

  public mapOrder(value: unknown): Order {
    return this.toOrder(value);
  }

  public mapToOrder(value: unknown): Order {
    return this.toOrder(value);
  }

  public mapToItem(value: unknown): Record<string, unknown> {
    return this.toItem(value);
  }

  public mapItem(value: unknown): OrderItem {
    return this.toDomainItem(value);
  }

  public mapItemToDomain(value: unknown): OrderItem {
    return this.toDomainItem(value);
  }

  public mapItemToPersistence(value: unknown): Record<string, unknown> {
    return this.toPersistenceItem(value);
  }

  private toLegacyItems(record: Record<string, unknown>): OrderItem[] {
    const productName =
      record.productName ?? record.product_name ?? record.name ?? record.product;
    if (productName === undefined || productName === null) {
      throw this.invalid('items');
    }
    return [this.toDomainItem(record)];
  }

  private toOrderItems(rawItems: unknown): OrderItem[] {
    const unwrapped = this.unwrap(rawItems);

    if (Array.isArray(unwrapped)) {
      if (unwrapped.length === 0) {
        throw this.invalid('items');
      }
      return unwrapped.map((item) => this.toDomainItem(item));
    }

    if (this.asRecord(unwrapped)) {
      return [this.toDomainItem(unwrapped)];
    }

    throw this.invalid('items');
  }

  private normalizeStatus(value: unknown): OrderStatus {
    const unwrapped = this.unwrap(value);
    if (typeof unwrapped !== 'string' || unwrapped.trim().length === 0) {
      return OrderItemMapper.DEFAULT_STATUS;
    }
    return unwrapped.trim().toUpperCase() as OrderStatus;
  }

  private normalizeDate(value: unknown, field: string, fallback: string): string {
    const unwrapped = this.unwrap(value);

    if (unwrapped === undefined || unwrapped === null || unwrapped === '') {
      return fallback;
    }

    if (unwrapped instanceof Date) {
      if (Number.isNaN(unwrapped.getTime())) {
        throw this.invalid(field);
      }
      return unwrapped.toISOString();
    }

    if (typeof unwrapped === 'number' && Number.isFinite(unwrapped)) {
      const milliseconds =
        Math.abs(unwrapped) < 1_000_000_000_000 ? unwrapped * 1000 : unwrapped;
      const date = new Date(milliseconds);
      if (Number.isNaN(date.getTime())) {
        throw this.invalid(field);
      }
      return date.toISOString();
    }

    if (typeof unwrapped === 'string') {
      const text = unwrapped.trim();
      if (text.length === 0) {
        return fallback;
      }
      const parsed = new Date(text);
      if (Number.isNaN(parsed.getTime())) {
        throw this.invalid(field);
      }
      return text;
    }

    throw this.invalid(field);
  }

  private toPositiveInteger(value: unknown, field: string, fallback?: number): number {
    const numeric = this.toFiniteNumber(value);

    if (numeric === null) {
      if (fallback !== undefined) {
        return fallback;
      }
      throw this.invalid(field);
    }

    const integer = Math.trunc(numeric);
    if (integer < 1) {
      if (fallback !== undefined) {
        return fallback;
      }
      throw this.invalid(field);
    }

    return integer;
  }

  private requiredString(value: unknown, field: string): string {
    const unwrapped = this.unwrap(value);
    if (typeof unwrapped !== 'string' && typeof unwrapped !== 'number') {
      throw this.invalid(field);
    }

    const text = String(unwrapped).trim();
    if (text.length === 0) {
      throw this.invalid(field);
    }

    return text;
  }

  private optionalString(value: unknown): string | undefined {
    const unwrapped = this.unwrap(value);
    if (typeof unwrapped !== 'string' && typeof unwrapped !== 'number') {
      return undefined;
    }

    const text = String(unwrapped).trim();
    return text.length > 0 ? text : undefined;
  }

  private toFiniteNumber(value: unknown): number | null {
    const unwrapped = this.unwrap(value);

    if (typeof unwrapped === 'number') {
      return Number.isFinite(unwrapped) ? unwrapped : null;
    }

    if (typeof unwrapped === 'string' && unwrapped.trim().length > 0) {
      const parsed = Number(unwrapped);
      return Number.isFinite(parsed) ? parsed : null;
    }

    return null;
  }

  private calculateTotal(items: readonly OrderItem[]): number {
    const total = items.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0,
    );
    return this.roundMoney(total);
  }

  private roundMoney(value: number): number {
    return Math.round((value + Number.EPSILON) * 100) / 100;
  }

  private asRecord(value: unknown): Record<string, unknown> | null {
    const unwrapped = this.unwrap(value);
    if (!unwrapped || typeof unwrapped !== 'object' || Array.isArray(unwrapped)) {
      return null;
    }
    return unwrapped as Record<string, unknown>;
  }

  private unwrap(value: unknown): unknown {
    if (!value || typeof value !== 'object' || Array.isArray(value) || value instanceof Date) {
      return value;
    }

    const record = value as Record<string, unknown>;
    const keys = Object.keys(record);
    if (keys.length !== 1) {
      return value;
    }

    switch (keys[0]) {
      case 'S':
        return record.S;
      case 'N':
        return record.N;
      case 'BOOL':
        return record.BOOL;
      case 'NULL':
        return record.NULL === true ? null : record.NULL;
      case 'M':
        return record.M;
      case 'L':
        return record.L;
      default:
        return value;
    }
  }

  private invalid(field: string, cause?: unknown): OrderPersistenceError {
    return new OrderPersistenceError(
      `El ítem de DynamoDB no contiene un valor válido para ${field}.`,
      cause,
    );
  }
}

export { OrderItemMapper as DynamoOrderItemMapper };
export default OrderItemMapper;

// === ARCHIVO: api/src/infrastructure/dynamodb/dynamo-order-deletion.adapter.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { DeleteCommand } from '@aws-sdk/lib-dynamodb';
import type { DeleteCommandInput } from '@aws-sdk/lib-dynamodb';
import { Logger } from '@nestjs/common';
import type { OrderDeletionPort } from '../../application/ports/order-deletion.port';
import { OrderDeletionConflictError } from '../../domain/orders/errors/order-deletion-conflict.error';
import { OrderPersistenceError } from '../../domain/orders/errors/order-persistence.error';
import type { Order } from '../../domain/orders/order.model';
import type { DynamoDBDocumentClient } from './dynamodb-document-client.provider';

/**
 * Ejecuta el borrado condicional en DynamoDB. La condición cierra la carrera
 * entre la lectura del caso de uso y el Delete: solo elimina si la orden sigue
 * existiendo y continúa en un estado que admite eliminación.
 */
export class DynamoOrderDeletionAdapter implements OrderDeletionPort {
  private static readonly DEFAULT_TABLE_NAME = 'orders';
  private static readonly PENDING_STATUS = 'PENDING';
  private static readonly CANCELLED_STATUS = 'CANCELLED';

  private readonly tableName: string;
  private readonly logger = new Logger(DynamoOrderDeletionAdapter.name);

  constructor(private readonly documentClient: DynamoDBDocumentClient) {
    this.tableName = DynamoOrderDeletionAdapter.resolveTableName();
  }

  public async delete(
    orderOrId: string | Order,
    expectedVersion?: number,
  ): Promise<void> {
    const orderId = typeof orderOrId === 'string' ? orderOrId.trim() : orderOrId.orderId.trim();
    if (!orderId) {
      throw new OrderPersistenceError(
        'deleteOrder',
        'No es posible eliminar una orden sin un identificador válido.',
      );
    }

    const hasExpectedVersion = expectedVersion !== undefined;
    if (
      hasExpectedVersion &&
      (!Number.isInteger(expectedVersion) || (expectedVersion as number) < 1)
    ) {
      throw new OrderPersistenceError(
        'deleteOrder',
        'La versión esperada para eliminar la orden no es válida.',
      );
    }

    const input: DeleteCommandInput = {
      TableName: this.tableName,
      Key: { orderId },
      ConditionExpression: this.buildConditionExpression(hasExpectedVersion),
      ExpressionAttributeNames: { '#status': 'status' },
      ExpressionAttributeValues: {
        ':pending': DynamoOrderDeletionAdapter.PENDING_STATUS,
        ':cancelled': DynamoOrderDeletionAdapter.CANCELLED_STATUS,
      },
    };

    if (hasExpectedVersion) {
      input.ExpressionAttributeNames = {
        ...input.ExpressionAttributeNames,
        '#version': 'version',
      };
      input.ExpressionAttributeValues = {
        ...input.ExpressionAttributeValues,
        ':expectedVersion': expectedVersion,
      };
    }

    try {
      await this.documentClient.send(new DeleteCommand(input));
    } catch (error) {
      if (this.isConditionalCheckFailed(error)) {
        this.logger.warn(
          `La eliminación condicional de la orden ${orderId} no se aplicó: ` +
            'la orden ya no existe o su estado cambió antes del borrado.',
        );
        throw new OrderDeletionConflictError(orderId);
      }

      this.logger.error(
        `Error de DynamoDB al eliminar la orden ${orderId}: ${this.describeError(error)}`,
      );

      if (error instanceof OrderPersistenceError) {
        throw error;
      }

      throw OrderPersistenceError.from(error, 'deleteOrder');
    }
  }

  private buildConditionExpression(hasExpectedVersion: boolean): string {
    const baseCondition =
      'attribute_exists(orderId) AND #status IN (:pending, :cancelled)';
    return hasExpectedVersion
      ? `${baseCondition} AND #version = :expectedVersion`
      : baseCondition;
  }

  private isConditionalCheckFailed(error: unknown): boolean {
    throw new Error('TODO(reto): isConditionalCheckFailed');
  }

  private describeError(error: unknown): string {
    if (error instanceof Error) {
      return `${error.name}: ${error.message}`;
    }
    try {
      const serialized = JSON.stringify(error);
      return serialized === undefined ? String(error) : serialized;
    } catch {
      return String(error);
    }
  }

  private static resolveTableName(): string {
    const candidates = [
      process.env.ORDERS_TABLE_NAME,
      process.env.DYNAMODB_TABLE_NAME,
    ];
    for (const candidate of candidates) {
      if (typeof candidate === 'string' && candidate.trim().length > 0) {
        return candidate.trim();
      }
    }
    return DynamoOrderDeletionAdapter.DEFAULT_TABLE_NAME;
  }
}

export default DynamoOrderDeletionAdapter;

// === ARCHIVO: api/src/infrastructure/dynamodb/dynamo-order-list.adapter.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Injectable, Optional } from '@nestjs/common';
import { OrderListPort } from '../../application/ports/order-list.port';
import { OrderPersistenceError } from '../../domain/orders/errors/order-persistence.error';
import { Order, OrderItem } from '../../domain/orders/order.model';
import { DynamoDBDocumentClient } from './dynamodb-document-client.provider';
import { OrderItemMapper } from './order-item.mapper';

export interface OrderListQuery {
  readonly limit?: number;
  readonly nextToken?: string;
  readonly pageSize?: number;
  readonly pageToken?: string;
  readonly exclusiveStartKey?: Record<string, unknown>;
}

export interface OrderListPage {
  readonly orders: Order[];
  readonly items: Order[];
  readonly nextToken?: string;
  readonly limit: number;
}

export type OrderListPortBinding = OrderListPort;

interface NormalizedListArguments {
  readonly limit: number;
  readonly nextToken?: string;
  readonly exclusiveStartKey?: Record<string, unknown>;
}

/**
 * Adaptador de lectura paginada. Mantiene el acceso a DynamoDB fuera del
 * núcleo y entrega exclusivamente objetos del modelo de dominio.
 */
@Injectable()
export class DynamoOrderListReadAdapter {
  private static readonly DEFAULT_TABLE_NAME = 'orders';
  private static readonly DEFAULT_LIMIT = 20;
  private static readonly MAX_LIMIT = 100;

  private readonly tableName: string;

  constructor(
    private readonly documentClient: DynamoDBDocumentClient,
    @Optional() private readonly orderItemMapper?: OrderItemMapper,
  ) {
    this.tableName = DynamoOrderListReadAdapter.resolveTableName();
  }

  async list(options?: OrderListQuery): Promise<OrderListPage>;
  async list(limit?: number, nextToken?: string): Promise<OrderListPage>;
  async list(nextToken?: string, limit?: number): Promise<OrderListPage>;
  async list(
    first?: number | string | OrderListQuery,
    second?: string | number,
  ): Promise<OrderListPage> {
    throw new Error('TODO(reto): list');
  }

  async listOrders(
    first?: number | string | OrderListQuery,
    second?: string | number,
  ): Promise<OrderListPage> {
    throw new Error('TODO(reto): listOrders');
  }

  async findAll(
    first?: number | string | OrderListQuery,
    second?: string | number,
  ): Promise<OrderListPage> {
    throw new Error('TODO(reto): findAll');
  }

  async getOrders(
    first?: number | string | OrderListQuery,
    second?: string | number,
  ): Promise<OrderListPage> {
    throw new Error('TODO(reto): getOrders');
  }

  async execute(
    first?: number | string | OrderListQuery,
    second?: string | number,
  ): Promise<OrderListPage> {
    throw new Error('TODO(reto): execute');
  }

  private async listInternal(
    first?: number | string | OrderListQuery,
    second?: string | number,
  ): Promise<OrderListPage> {
    try {
      const argumentsNormalized = this.normalizeArguments(first, second);
      const request = this.buildScanRequest(argumentsNormalized);
      const response = await this.executeScan(request);
      const rawItems = this.extractItems(response);
      const orders = rawItems
        .map((rawItem, index) => this.toOrder(rawItem, index))
        .sort((left, right) => {
          const byCreationDate = right.createdAt.localeCompare(left.createdAt);
          return byCreationDate !== 0
            ? byCreationDate
            : left.orderId.localeCompare(right.orderId);
        });
      const lastEvaluatedKey = this.extractLastEvaluatedKey(response);
      const nextToken = lastEvaluatedKey
        ? this.encodeNextToken(lastEvaluatedKey)
        : undefined;

      return this.buildPage(orders, nextToken, argumentsNormalized.limit);
    } catch (error) {
      if (error instanceof OrderPersistenceError) {
        throw error;
      }
      throw OrderPersistenceError.from(error, 'listOrders');
    }
  }

  private buildPage(
    orders: Order[],
    nextToken: string | undefined,
    limit: number,
  ): OrderListPage {
    const page = { orders, nextToken } as OrderListPage;

    // Los alias facilitan su uso desde distintos casos de uso sin alterar el
    // contrato JSON público, que contiene únicamente orders y nextToken.
    Object.defineProperties(page, {
      items: { value: orders, enumerable: false },
      limit: { value: limit, enumerable: false },
    });

    return page;
  }

  private normalizeArguments(
    first?: number | string | OrderListQuery,
    second?: string | number,
  ): NormalizedListArguments {
    let rawLimit: unknown;
    let rawToken: unknown;
    let exclusiveStartKey: Record<string, unknown> | undefined;

    if (typeof first === 'object' && first !== null) {
      rawLimit = first.limit ?? first.pageSize;
      rawToken = first.nextToken ?? first.pageToken;
      exclusiveStartKey = this.asRecord(first.exclusiveStartKey) ?? undefined;

      if (
        exclusiveStartKey === undefined &&
        rawLimit === undefined &&
        rawToken === undefined &&
        'orderId' in first
      ) {
        exclusiveStartKey = first as Record<string, unknown>;
      }
    } else if (typeof first === 'number') {
      rawLimit = first;
      rawToken = second;
    } else if (typeof first === 'string') {
      rawToken = first;
      rawLimit = typeof second === 'number' ? second : undefined;
    } else if (typeof second === 'number') {
      rawLimit = second;
    } else if (typeof second === 'string') {
      rawToken = second;
    }

    const nextToken =
      typeof rawToken === 'string' && rawToken.trim().length > 0
        ? rawToken.trim()
        : undefined;

    return {
      limit: this.normalizeLimit(rawLimit),
      nextToken,
      exclusiveStartKey,
    };
  }

  private buildScanRequest(
    argumentsNormalized: NormalizedListArguments,
  ): Record<string, unknown> {
    const request: Record<string, unknown> = {
      TableName: this.tableName,
      Limit: argumentsNormalized.limit,
      ConsistentRead: false,
    };

    if (argumentsNormalized.exclusiveStartKey) {
      request.ExclusiveStartKey = argumentsNormalized.exclusiveStartKey;
    } else if (argumentsNormalized.nextToken) {
      request.ExclusiveStartKey = this.decodeNextToken(
        argumentsNormalized.nextToken,
      );
    }

    return request;
  }

  private async executeScan(
    request: Record<string, unknown>,
  ): Promise<unknown> {
    const root = this.asRecord(this.documentClient);

    if (!root) {
      throw new Error('The DynamoDB document client is not available.');
    }

    const containers = [
      root,
      this.asRecord(root.client),
      this.asRecord(root.documentClient),
      this.asRecord(root.dynamoDbDocumentClient),
    ].filter((container): container is Record<string, unknown> =>
      Boolean(container),
    );

    const scanMethodNames = [
      'scan',
      'scanItems',
      'scanTable',
      'query',
      'listOrders',
      'getOrders',
      'list',
    ] as const;

    for (const container of containers) {
      for (const methodName of scanMethodNames) {
        const candidate = container[methodName];
        if (typeof candidate === 'function') {
          return await (
            candidate as (input: Record<string, unknown>) => unknown
          ).call(container, request);
        }
      }
    }

    for (const container of containers) {
      const send = container.send;
      if (typeof send === 'function') {
        const command = this.createScanCommand(request);
        return await (send as (input: unknown) => unknown).call(
          container,
          command,
        );
      }
    }

    throw new Error(
      'The DynamoDB document client does not expose a scan operation.',
    );
  }

  private createScanCommand(request: Record<string, unknown>): unknown {
    try {
      const dynamoDbLibrary = require('@aws-sdk/lib-dynamodb') as {
        ScanCommand?: new (input: Record<string, unknown>) => unknown;
      };

      if (typeof dynamoDbLibrary.ScanCommand === 'function') {
        return new dynamoDbLibrary.ScanCommand(request);
      }
    } catch {
      // El proveedor principal ya debería exponer scan; este respaldo evita
      // acoplar el adaptador a una única forma de envolver el SDK.
    }

    return request;
  }

  private extractItems(response: unknown): unknown[] {
    if (Array.isArray(response)) {
      return response;
    }

    const record = this.asRecord(response);
    if (!record) {
      return [];
    }

    for (const key of ['Items', 'items', 'orders', 'records']) {
      const value = record[key];
      if (Array.isArray(value)) {
        return value;
      }
    }

    const nested = record.data ?? record.body;
    return nested !== undefined && nested !== response
      ? this.extractItems(nested)
      : [];
  }

  private extractLastEvaluatedKey(
    response: unknown,
  ): Record<string, unknown> | null {
    const record = this.asRecord(response);
    if (!record) {
      return null;
    }

    const direct =
      this.asRecord(record.LastEvaluatedKey) ??
      this.asRecord(record.lastEvaluatedKey);

    if (direct && Object.keys(direct).length > 0) {
      return direct;
    }

    const nested = record.data ?? record.body;
    return nested !== undefined && nested !== response
      ? this.extractLastEvaluatedKey(nested)
      : null;
  }

  private toOrder(rawValue: unknown, index: number): Order {
    throw new Error('TODO(reto): toOrder');
  }

  private toOrderItem(rawValue: unknown): OrderItem {
    throw new Error('TODO(reto): toOrderItem');
  }

  private invokeOrderItemMapper(rawValue: unknown): unknown {
    if (!this.orderItemMapper) {
      return undefined;
    }

    const mapper = this.orderItemMapper as unknown;

    if (typeof mapper === 'function') {
      return (mapper as (value: unknown) => unknown)(rawValue);
    }

    const mapperRecord = this.asRecord(mapper);
    if (!mapperRecord) {
      return undefined;
    }

    const methodNames = [
      'toDomainItem',
      'toDomain',
      'toOrderItem',
      'fromPersistence',
      'toEntity',
      'map',
    ] as const;

    for (const methodName of methodNames) {
      const candidate = mapperRecord[methodName];
      if (typeof candidate === 'function') {
        try {
          return (candidate as (value: unknown) => unknown).call(
            mapper,
            rawValue,
          );
        } catch {
          return undefined;
        }
      }
    }

    return undefined;
  }

  private normalizeOrderId(value: unknown): string {
    const orderId = this.requiredString(value, 'orderId');
    return orderId.startsWith('ORDER#')
      ? orderId.slice('ORDER#'.length)
      : orderId;
  }

  private normalizeLimit(value: unknown): number {
    const parsed = this.toFiniteNumber(value);

    if (parsed === null || parsed < 1) {
      return DynamoOrderListReadAdapter.DEFAULT_LIMIT;
    }

    return Math.min(
      Math.trunc(parsed),
      DynamoOrderListReadAdapter.MAX_LIMIT,
    );
  }

  private encodeNextToken(lastEvaluatedKey: Record<string, unknown>): string {
    const payload = JSON.stringify({ version: 1, key: lastEvaluatedKey });
    return Buffer.from(payload, 'utf8').toString('base64url');
  }

  private decodeNextToken(nextToken: string): Record<string, unknown> {
    try {
      const trimmed = nextToken.trim();
      const serialized = trimmed.startsWith('{')
        ? trimmed
        : Buffer.from(trimmed, 'base64url').toString('utf8');
      const decoded: unknown = JSON.parse(serialized);
      const decodedRecord = this.asRecord(decoded);
      const key = this.asRecord(decodedRecord?.key) ?? decodedRecord;

      if (!key || Object.keys(key).length === 0 || 'version' in key) {
        throw new Error('The token does not contain a DynamoDB key.');
      }

      return key;
    } catch {
      throw OrderPersistenceError.from(
        new Error('The pagination token is not valid.'),
        'listOrders.decodeNextToken',
      );
    }
  }

  private calculateTotal(items: readonly OrderItem[]): number {
    throw new Error('TODO(reto): calculateTotal');
  }

  private roundMoney(value: number): number {
    throw new Error('TODO(reto): roundMoney');
  }

  private requiredString(value: unknown, field: string): string {
    throw new Error('TODO(reto): requiredString');
  }

  private optionalString(value: unknown): string | undefined {
    if (typeof value === 'string') {
      const normalized = value.trim();
      return normalized.length > 0 ? normalized : undefined;
    }

    if (typeof value === 'number' && Number.isFinite(value)) {
      return String(value);
    }

    return undefined;
  }

  private toPositiveInteger(value: unknown, field: string): number {
    const parsed = this.toFiniteNumber(value);

    if (parsed === null || !Number.isInteger(parsed) || parsed < 1) {
      throw new Error(`The field ${field} must be a positive integer.`);
    }

    return parsed;
  }

  private toFiniteNumber(value: unknown): number | null {
    throw new Error('TODO(reto): toFiniteNumber');
  }

  private asRecord(value: unknown): Record<string, unknown> | null {
    throw new Error('TODO(reto): asRecord');
  }

  private static resolveTableName(): string {
    throw new Error('TODO(reto): resolveTableName');
  }
}

export function asOrderListPort(
  adapter: DynamoOrderListReadAdapter,
): OrderListPort {
  return adapter as unknown as OrderListPort;
}

export {
  DynamoOrderListReadAdapter as DynamoOrderListAdapter,
  DynamoOrderListReadAdapter as DynamoOrderReadListAdapter,
  DynamoOrderListReadAdapter as DynamoOrderListPersistenceAdapter,
};

export default DynamoOrderListReadAdapter;

// === ARCHIVO: api/src/infrastructure/http/create-order.request.ts ===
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

// === ARCHIVO: api/src/infrastructure/http/update-order.request.ts ===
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

// === ARCHIVO: api/src/infrastructure/http/order.response.ts ===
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

// === ARCHIVO: api/src/infrastructure/http/order-http.mapper.ts ===
import { Injectable } from '@nestjs/common';
import type { Order, OrderItem } from '../../domain/orders/order.model';
import type {
  OrderListResponse,
  OrderItemResponse,
  OrderResponse,
} from './order.response';

@Injectable()
export class OrderHttpMapper {
  toResponse(order: Order): OrderResponse {
    return {
      orderId: order.orderId,
      customerId: order.customerId,
      items: order.items.map((item) => this.toItemResponse(item)),
      total: order.total,
      status: order.status,
      version: order.version,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
    } as OrderResponse;
  }

  toOrderResponse(order: Order): OrderResponse {
    return this.toResponse(order);
  }

  toItemResponse(item: OrderItem): OrderItemResponse {
    return {
      productName: item.productName,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
    } as OrderItemResponse;
  }

  toListResponse(
    orders: readonly Order[],
    nextToken?: string,
  ): OrderListResponse {
    const response = {
      orders: orders.map((order) => this.toResponse(order)),
      ...(nextToken ? { nextToken } : {}),
    };

    return response as OrderListResponse;
  }

  toOrderListResponse(
    orders: readonly Order[],
    nextToken?: string,
  ): OrderListResponse {
    return this.toListResponse(orders, nextToken);
  }
}

// === ARCHIVO: api/src/infrastructure/http/order-exception.filter.ts ===
import {
  ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { InvalidOrderTransitionError } from '../../domain/orders/errors/invalid-order-transition.error';
import { OrderAlreadyExistsError } from '../../domain/orders/errors/order-already-exists.error';
import { OrderDeletionConflictError } from '../../domain/orders/errors/order-deletion-conflict.error';
import { OrderNotDeletableError } from '../../domain/orders/errors/order-not-deletable.error';
import { OrderNotFoundError } from '../../domain/orders/errors/order-not-found.error';
import { OrderPersistenceError } from '../../domain/orders/errors/order-persistence.error';
import { OrderValidationError } from '../../domain/orders/errors/order-validation.error';
import { OrderVersionConflictError } from '../../domain/orders/errors/order-version-conflict.error';
import type { ErrorResponse } from './order.response';

interface HttpResponseLike {
  status(code: number): {
    json(body: ErrorResponse): void;
  };
}

interface ResolvedError {
  status: number;
  body: ErrorResponse;
}

@Catch()
export class OrderExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(OrderExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const resolved = this.resolve(exception);
    const response = host.switchToHttp().getResponse<HttpResponseLike>();

    response.status(resolved.status).json(resolved.body);
  }

  private resolve(exception: unknown): ResolvedError {
    if (exception instanceof HttpException) {
      return this.fromHttpException(exception);
    }

    if (exception instanceof OrderValidationError) {
      return this.fromDomainError(
        HttpStatus.BAD_REQUEST,
        exception,
        'ORDER_VALIDATION_ERROR',
      );
    }

    if (exception instanceof OrderNotFoundError) {
      return this.fromDomainError(
        HttpStatus.NOT_FOUND,
        exception,
        'ORDER_NOT_FOUND',
      );
    }

    if (exception instanceof OrderAlreadyExistsError) {
      return this.fromDomainError(
        HttpStatus.CONFLICT,
        exception,
        'ORDER_ALREADY_EXISTS',
      );
    }

    if (exception instanceof OrderVersionConflictError) {
      return this.fromDomainError(
        HttpStatus.CONFLICT,
        exception,
        'ORDER_VERSION_CONFLICT',
      );
    }

    if (exception instanceof InvalidOrderTransitionError) {
      return this.fromDomainError(
        HttpStatus.CONFLICT,
        exception,
        'INVALID_ORDER_TRANSITION',
      );
    }

    if (exception instanceof OrderNotDeletableError) {
      return this.fromDomainError(
        HttpStatus.CONFLICT,
        exception,
        'ORDER_NOT_DELETABLE',
      );
    }

    if (exception instanceof OrderDeletionConflictError) {
      return this.fromDomainError(
        HttpStatus.CONFLICT,
        exception,
        'ORDER_DELETION_CONFLICT',
      );
    }

    if (exception instanceof OrderPersistenceError) {
      this.logInternalError(exception);

      return this.build(
        HttpStatus.SERVICE_UNAVAILABLE,
        this.readCode(exception, 'ORDER_PERSISTENCE_ERROR'),
        'El servicio de persistencia no está disponible temporalmente.',
      );
    }

    this.logInternalError(exception);

    return this.build(
      HttpStatus.INTERNAL_SERVER_ERROR,
      'INTERNAL_ERROR',
      'Ocurrió un error inesperado al procesar la orden.',
    );
  }

  private fromDomainError(
    status: number,
    error: Error,
    fallbackCode: string,
  ): ResolvedError {
    return this.build(
      status,
      this.readCode(error, fallbackCode),
      error.message || 'La operación sobre la orden no pudo completarse.',
      this.readDetails(error),
    );
  }

  private fromHttpException(exception: HttpException): ResolvedError {
    const status = exception.getStatus();
    const response = exception.getResponse();
    let code = this.statusToCode(status);
    let message = exception.message;
    let details: string[] = [];

    if (typeof response === 'string') {
      message = response;
    } else if (this.isRecord(response)) {
      if (typeof response.code === 'string' && response.code.length > 0) {
        code = response.code;
      }

      if (Array.isArray(response.message)) {
        details = this.toStringArray(response.message);
        message = 'La solicitud no es válida.';
      } else if (typeof response.message === 'string') {
        message = response.message;
      }

      if (Array.isArray(response.details)) {
        details = this.toStringArray(response.details);
      }
    }

    return this.build(status, code, message, details);
  }

  private build(
    status: number,
    code: string,
    message: string,
    details: string[] = [],
  ): ResolvedError {
    const body = {
      code,
      message,
      ...(details.length > 0 ? { details } : {}),
    } as ErrorResponse;

    return { status, body };
  }

  private readCode(error: Error, fallback: string): string {
    const candidate = (error as Error & { code?: unknown }).code;

    return typeof candidate === 'string' && candidate.length > 0
      ? candidate
      : fallback;
  }

  private readDetails(error: Error): string[] {
    const candidate = (error as Error & { details?: unknown }).details;

    if (Array.isArray(candidate)) {
      return this.toStringArray(candidate);
    }

    return typeof candidate === 'string' && candidate.length > 0
      ? [candidate]
      : [];
  }

  private toStringArray(values: readonly unknown[]): string[] {
    return values.filter(
      (value): value is string =>
        typeof value === 'string' && value.length > 0,
    );
  }

  private statusToCode(status: number): string {
    switch (status) {
      case HttpStatus.BAD_REQUEST:
        return 'BAD_REQUEST';
      case HttpStatus.NOT_FOUND:
        return 'NOT_FOUND';
      case HttpStatus.CONFLICT:
        return 'CONFLICT';
      case HttpStatus.SERVICE_UNAVAILABLE:
        return 'SERVICE_UNAVAILABLE';
      default:
        return 'HTTP_ERROR';
    }
  }

  private logInternalError(exception: unknown): void {
    const message =
      exception instanceof Error
        ? exception.message
        : 'Error desconocido sin instancia de Error.';
    const stack = exception instanceof Error ? exception.stack : undefined;

    this.logger.error('Error interno procesando una orden: ' + message, stack);
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
  }
}

// === ARCHIVO: api/src/infrastructure/http/orders.controller.ts ===
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Logger,
  Param,
  Post,
  Put,
  Query,
  UseFilters,
} from '@nestjs/common';
import { OrderDeletionService } from '../../application/orders/order-deletion.service';
import { OrderListService } from '../../application/orders/order-list.service';
import { OrderQueryService } from '../../application/orders/order-query.service';
import { OrderReadCache } from '../../application/orders/order-read-cache';
import { OrderUpdateService } from '../../application/orders/order-update.service';
import { OrderValidationError } from '../../domain/orders/errors/order-validation.error';
import type { Order } from '../../domain/orders/order.model';
import type { CreateOrderRequest } from './create-order.request';
import { OrderExceptionFilter } from './order-exception.filter';
import { OrderHttpMapper } from './order-http.mapper';
import type { OrderListResponse, OrderResponse } from './order.response';
import type { UpdateOrderRequest } from './update-order.request';

const LIST_METHOD_NAMES = [
  'list',
  'execute',
  'listOrders',
  'getOrders',
  'findOrders',
  'findAll',
  'page',
] as const;

const CACHE_INVALIDATION_METHODS = [
  'invalidate',
  'evict',
  'delete',
  'remove',
  'invalidateOrder',
  'evictOrder',
  'invalidateCache',
  'invalidateOrderCache',
] as const;

interface NormalizedOrderList {
  orders: Order[];
  nextToken?: string;
}

@Controller('orders')
@UseFilters(OrderExceptionFilter)
export class OrdersController {
  private readonly logger = new Logger(OrdersController.name);

  constructor(
    private readonly createOrderService: CreateOrderService,
    private readonly orderQueryService: OrderQueryService,
    private readonly orderUpdateService: OrderUpdateService,
    private readonly orderDeletionService: OrderDeletionService,
    private readonly orderListService: OrderListService,
    private readonly orderReadCache: OrderReadCache,
    private readonly orderHttpMapper: OrderHttpMapper,
  ) {}

  @Get()
  async listOrders(
    @Query('limit') limitParam?: string,
    @Query('nextToken') nextTokenParam?: string,
  ): Promise<OrderListResponse> {
    const limit = this.parseLimit(limitParam);
    const nextToken = this.normalizeRequestToken(nextTokenParam);
    const result = await this.invokeListService(limit, nextToken);

    return this.orderHttpMapper.toListResponse(
      result.orders,
      result.nextToken,
    );
  }

  @Post()
  async createOrder(
    @Body() request: CreateOrderRequest,
  ): Promise<OrderResponse> {
    const order = await this.createOrderService.execute({
      customerId: request.customerId,
      items: request.items.map((item) => ({
        productName: item.productName,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
      })),
      idempotencyKey: request.idempotencyKey,
    });

    await this.invalidateOrderCache(order.orderId);

    return this.orderHttpMapper.toResponse(order);
  }

  @Get(':orderId')
  async getOrder(
    @Param('orderId') orderId: string,
  ): Promise<OrderResponse> {
    const order = await this.orderQueryService.get(orderId);

    return this.orderHttpMapper.toResponse(order);
  }

  @Put(':orderId')
  async updateOrder(
    @Param('orderId') orderId: string,
    @Body() request: UpdateOrderRequest,
  ): Promise<OrderResponse> {
    const order = await this.orderUpdateService.execute(orderId, {
      orderId,
      status: request.status,
      expectedVersion: request.expectedVersion,
    });

    await this.invalidateOrderCache(orderId);

    return this.orderHttpMapper.toResponse(order);
  }

  @Delete(':orderId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteOrder(@Param('orderId') orderId: string): Promise<void> {
    await this.orderDeletionService.execute(orderId);
    await this.invalidateOrderCache(orderId);
  }

  private async invokeListService(
    limit: number | undefined,
    nextToken: string | undefined,
  ): Promise<NormalizedOrderList> {
    const service = this.orderListService as unknown as Record<
      string,
      unknown
    >;

    for (const methodName of LIST_METHOD_NAMES) {
      const candidate = service[methodName];

      if (typeof candidate === 'function') {
        const method = candidate as (...args: unknown[]) => unknown;
        const args = this.buildListArguments(method, limit, nextToken);
        const result = await method.apply(this.orderListService, args);

        return this.normalizeListResult(result);
      }
    }

    throw new Error(
      'OrderListService no expone una operación de listado compatible.',
    );
  }

  private buildListArguments(
    method: (...args: unknown[]) => unknown,
    limit: number | undefined,
    nextToken: string | undefined,
  ): unknown[] {
    const parameterNames = this.functionParameterNames(method).map((name) =>
      name.toLowerCase(),
    );

    if (parameterNames.length === 0) {
      if (method.length >= 2) {
        return [limit, nextToken];
      }

      return method.length === 1 ? [{ limit, nextToken }] : [];
    }

    if (parameterNames.length === 1) {
      const parameter = parameterNames[0];

      if (parameter.includes('limit') || parameter.includes('page')) {
        return [limit];
      }

      if (parameter.includes('token') || parameter.includes('cursor')) {
        return [nextToken];
      }

      return [{ limit, nextToken, pageSize: limit, cursor: nextToken }];
    }

    const first = parameterNames[0];
    const second = parameterNames[1];
    const firstIsToken =
      first.includes('token') || first.includes('cursor');
    const secondIsLimit =
      second.includes('limit') || second.includes('page');

    return firstIsToken && secondIsLimit
      ? [nextToken, limit]
      : [limit, nextToken];
  }

  private normalizeListResult(result: unknown): NormalizedOrderList {
    if (Array.isArray(result)) {
      return { orders: result as Order[] };
    }

    if (!this.isRecord(result)) {
      return { orders: [] };
    }

    const container = this.isRecord(result.data) ? result.data : result;
    const rawOrders =
      container.orders ??
      container.items ??
      container.results ??
      container.data;
    const orders = Array.isArray(rawOrders) ? (rawOrders as Order[]) : [];
    const nextToken = this.normalizeNextToken(
      container.nextToken ??
        container.nextCursor ??
        container.cursor ??
        container.lastEvaluatedKey,
    );

    return nextToken ? { orders, nextToken } : { orders };
  }

  private normalizeNextToken(value: unknown): string | undefined {
    if (typeof value === 'string') {
      return value.length > 0 ? value : undefined;
    }

    if (typeof value === 'number' && Number.isFinite(value)) {
      return String(value);
    }

    if (this.isRecord(value)) {
      if (
        typeof value.nextToken === 'string' &&
        value.nextToken.length > 0
      ) {
        return value.nextToken;
      }

      try {
        const serialized = JSON.stringify(value);
        return serialized && serialized !== '{}' ? serialized : undefined;
      } catch {
        return undefined;
      }
    }

    return undefined;
  }

  private parseLimit(rawLimit: string | undefined): number | undefined {
    if (rawLimit === undefined || rawLimit.trim().length === 0) {
      return undefined;
    }

    const limit = Number(rawLimit);

    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      throw OrderValidationError.forField(
        'limit',
        'Debe ser un número entero entre 1 y 100.',
      );
    }

    return limit;
  }

  private normalizeRequestToken(
    rawToken: string | undefined,
  ): string | undefined {
    if (rawToken === undefined) {
      return undefined;
    }

    const token = rawToken.trim();
    return token.length > 0 ? token : undefined;
  }

  private async invalidateOrderCache(orderId: string): Promise<void> {
    const cache = this.orderReadCache as unknown as Record<string, unknown>;

    for (const methodName of CACHE_INVALIDATION_METHODS) {
      const candidate = cache[methodName];

      if (typeof candidate === 'function') {
        try {
          await (candidate as (id: string) => unknown).call(
            this.orderReadCache,
            orderId,
          );
        } catch (error) {
          const reason =
            error instanceof Error ? error.message : String(error);
          this.logger.warn(
            'No se pudo invalidar la caché de la orden ' +
              orderId +
              ': ' +
              reason,
          );
        }

        return;
      }
    }
  }

  private functionParameterNames(
    method: (...args: unknown[]) => unknown,
  ): string[] {
    const source = Function.prototype.toString.call(method);
    const match = /^[^(]*\(([^)]*)\)/.exec(source);

    if (!match) {
      return [];
    }

    return match[1]
      .split(',')
      .map((part) => {
        const cleaned = part
          .trim()
          .replace(/^\.\.\./, '')
          .split('=')[0]
          .trim();
        const identifier = /^([A-Za-z_$][\w$]*)/.exec(cleaned);

        return identifier ? identifier[1] : '';
      })
      .filter((name) => name.length > 0);
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
  }
}

// === ARCHIVO: api/src/app/app.module.ts ===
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

// === ARCHIVO: api/src/main.ts ===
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

// === ARCHIVO: api/src/shared/uuid-id-generator.ts ===
import { randomUUID, createHash } from 'crypto';
import type { IdGenerator } from '../application/ports/id-generator.port';

/**
 * Generador de identificadores de orden.
 *
 * Si la petición trae una clave de idempotencia, el identificador se deriva de
 * ella de forma determinista (UUID v5-like a partir de SHA-256). Así, reintentos
 * del mismo formulario producen el mismo orderId y la escritura condicional
 * de DynamoDB evita duplicados. Sin clave, se genera un UUID aleatorio.
 */
export class UuidIdGenerator implements IdGenerator {
  private static readonly NAMESPACE_PREFIX = 'orders-idempotency:';

  generate(idempotencyKey?: string): string {
    if (idempotencyKey !== undefined && idempotencyKey.trim().length > 0) {
      return this.generateFromIdempotencyKey(idempotencyKey.trim());
    }

    return randomUUID();
  }

  generateFromIdempotencyKey(idempotencyKey: string): string {
    const normalized = idempotencyKey.trim();

    if (normalized.length === 0) {
      throw new Error('La clave de idempotencia no puede estar vacía.');
    }

    const digest = createHash('sha256')
      .update(UuidIdGenerator.NAMESPACE_PREFIX + normalized, 'utf8')
      .digest();

    const bytes = Buffer.from(digest.subarray(0, 16));

    // Versión 5 y variante RFC 4122, para que el formato sea de UUID válido.
    bytes[6] = (bytes[6] & 0x0f) | 0x50;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;

    const hex = bytes.toString('hex');

    return [
      hex.substring(0, 8),
      hex.substring(8, 12),
      hex.substring(12, 16),
      hex.substring(16, 20),
      hex.substring(20, 32),
    ].join('-');
  }
}

// === ARCHIVO: client/src/main.tsx ===
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './app/App';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('No se encontró el elemento raíz para montar la aplicación.');
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// === ARCHIVO: client/package.json ===
{
  "name": "reto-react",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "build": "tsc --noEmit && vite build",
    "test": "vitest run"
  },
  "dependencies": {
    "eslint": "10.17.0",
    "react": "18.3.1",
    "react-dom": "18.3.1",
    "vitest": "4.0.18"
  },
  "devDependencies": {
    "@types/react": "18.3.31",
    "@types/react-dom": "18.3.7",
    "@vitejs/plugin-react": "4.7.0",
    "typescript": "5.7.3",
    "vite": "5.4.21"
  }
}

// === ARCHIVO: client/tsconfig.json ===
{
  "compilerOptions": {
    "target": "ES2020",
    "lib": [
      "ES2020",
      "DOM",
      "DOM.Iterable"
    ],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "strictPropertyInitialization": false,
    "noEmit": true,
    "isolatedModules": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "allowImportingTsExtensions": true,
    "useDefineForClassFields": true,
    "types": [
      "vite/client"
    ]
  },
  "include": [
    "src"
  ],
  "exclude": [
    "node_modules",
    "dist",
    "_pendiente",
    "tests",
    "src/**/*.test.ts",
    "src/**/*.test.tsx",
    "src/**/*.spec.ts",
    "src/**/*.spec.tsx"
  ]
}

// === ARCHIVO: client/vite.config.ts ===
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({ plugins: [react()] });

// === ARCHIVO: client/index.html ===
<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Reto</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>

// === ARCHIVO: client/src/vite-env.d.ts ===
/// <reference types="vite/client" />

// === ARCHIVO: client/src/features/orders/model/order.ts ===
export const ORDER_STATUSES = [
  'CREATED',
  'CONFIRMED',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
] as const;

export type KnownOrderStatus = (typeof ORDER_STATUSES)[number];
export type OrderStatus = KnownOrderStatus | (string & Record<never, never>);

export interface OrderItemInput {
  productName: string;
  quantity: number;
  unitPrice: number;
}

export interface OrderItemResponse {
  productName: string;
  quantity: number;
  unitPrice: number;
}

export type OrderItem = OrderItemInput;

export interface Order {
  orderId: string;
  customerId: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface OrderResponse {
  orderId: string;
  customerId: string;
  items: OrderItemResponse[];
  total: number;
  status: string;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface OrderListResponse {
  orders: OrderResponse[];
  nextToken?: string;
}

export interface ErrorResponse {
  code: string;
  message: string;
  details?: string[];
}

// Contrato del cuerpo de PUT /orders/{orderId}: el estado nuevo y la versión que el cliente cree vigente.
export interface UpdateOrderRequest {
  status: string;
  expectedVersion: number;
}

export interface OrderItemFormValue {
  productName: string;
  quantity: string;
  unitPrice: string;
}

export interface OrderFormValues {
  customerId: string;
  items: OrderItemFormValue[];
}

export type OrderLineDraft = OrderItemFormValue;
export type OrderFormValue = OrderFormValues;

export function isKnownOrderStatus(value: unknown): value is KnownOrderStatus {
  return (
    typeof value === 'string' &&
    (ORDER_STATUSES as readonly string[]).includes(value)
  );
}

export function isOrderStatus(value: unknown): value is OrderStatus {
  return typeof value === 'string' && value.trim().length > 0;
}

export function createEmptyOrderItemFormValue(): OrderItemFormValue {
  return {
    productName: '',
    quantity: '1',
    unitPrice: '0',
  };
}

export function createEmptyOrderFormValues(): OrderFormValues {
  return {
    customerId: '',
    items: [createEmptyOrderItemFormValue()],
  };
}

// Subtotal de una línea redondeado a centavos para evitar errores de coma flotante.
export function getOrderItemSubtotal(item: OrderItemInput): number {
  const subtotal = item.quantity * item.unitPrice;
  return Math.round((subtotal + Number.EPSILON) * 100) / 100;
}

export function calculateOrderTotal(items: readonly OrderItemInput[]): number {
  const total = items.reduce(
    (accumulator, item) => accumulator + item.quantity * item.unitPrice,
    0,
  );

  return Math.round((total + Number.EPSILON) * 100) / 100;
}

export function toOrderItem(item: OrderItemResponse): OrderItem {
  return {
    productName: item.productName,
    quantity: item.quantity,
    unitPrice: item.unitPrice,
  };
}

export function toOrder(response: OrderResponse): Order {
  return {
    orderId: response.orderId,
    customerId: response.customerId,
    items: response.items.map(toOrderItem),
    total: response.total,
    status: response.status,
    version: response.version,
    createdAt: response.createdAt,
    updatedAt: response.updatedAt,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function isOrderItem(value: unknown): value is OrderItem {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.productName === 'string' &&
    typeof value.quantity === 'number' &&
    Number.isFinite(value.quantity) &&
    typeof value.unitPrice === 'number' &&
    Number.isFinite(value.unitPrice)
  );
}

export function isOrder(value: unknown): value is Order {
  if (!isRecord(value) || !Array.isArray(value.items)) {
    return false;
  }

  return (
    typeof value.orderId === 'string' &&
    typeof value.customerId === 'string' &&
    value.items.every(isOrderItem) &&
    typeof value.total === 'number' &&
    Number.isFinite(value.total) &&
    isOrderStatus(value.status) &&
    typeof value.version === 'number' &&
    Number.isInteger(value.version) &&
    typeof value.createdAt === 'string' &&
    typeof value.updatedAt === 'string'
  );
}

export function isOrderListResponse(value: unknown): value is OrderListResponse {
  if (!isRecord(value) || !Array.isArray(value.orders)) {
    return false;
  }

  const hasValidToken =
    value.nextToken === undefined || typeof value.nextToken === 'string';

  return value.orders.every(isOrder) && hasValidToken;
}

export function isErrorResponse(value: unknown): value is ErrorResponse {
  if (!isRecord(value)) {
    return false;
  }

  const hasValidDetails =
    value.details === undefined ||
    (Array.isArray(value.details) &&
      value.details.every((detail) => typeof detail === 'string'));

  return (
    typeof value.code === 'string' &&
    typeof value.message === 'string' &&
    hasValidDetails
  );
}

// === ARCHIVO: client/src/features/orders/model/create-order-input.ts ===
import {
  calculateOrderTotal,
  type OrderItemInput,
} from './order';

export type CreateOrderItemInput = OrderItemInput;

export interface CreateOrderInput {
  customerId: string;
  items: CreateOrderItemInput[];
  idempotencyKey: string;
}

export interface CreateOrderRequest {
  customerId: string;
  items: CreateOrderItemInput[];
  idempotencyKey: string;
}

export interface CreateOrderDraft {
  customerId: string;
  items: CreateOrderItemInput[];
}

export interface CreateOrderValidationIssue {
  field: string;
  message: string;
}

export interface CreateOrderValidationResult {
  valid: boolean;
  issues: CreateOrderValidationIssue[];
}

export type CreateOrderCommand = CreateOrderInput;

function normalizeItem(item: CreateOrderItemInput): CreateOrderItemInput {
  return {
    productName: item.productName.trim(),
    quantity: item.quantity,
    unitPrice: Math.round((item.unitPrice + Number.EPSILON) * 100) / 100,
  };
}

export function createOrderInput(
  customerId: string,
  items: readonly CreateOrderItemInput[],
  idempotencyKey: string,
): CreateOrderInput {
  return {
    customerId: customerId.trim(),
    items: items.map(normalizeItem),
    idempotencyKey: idempotencyKey.trim(),
  };
}

export function buildCreateOrderInput(
  draft: CreateOrderDraft,
  idempotencyKey: string,
): CreateOrderInput {
  return createOrderInput(draft.customerId, draft.items, idempotencyKey);
}

export function validateCreateOrderInput(
  input: CreateOrderInput,
): CreateOrderValidationResult {
  const issues: CreateOrderValidationIssue[] = [];

  if (input.customerId.trim().length === 0) {
    issues.push({
      field: 'customerId',
      message: 'Indica el cliente al que pertenece la orden.',
    });
  }

  if (input.idempotencyKey.trim().length === 0) {
    issues.push({
      field: 'idempotencyKey',
      message: 'No fue posible identificar el envío. Inténtalo nuevamente.',
    });
  }

  if (input.items.length === 0) {
    issues.push({
      field: 'items',
      message: 'Agrega al menos un producto a la orden.',
    });
  }

  input.items.forEach((item, index) => {
    if (item.productName.trim().length === 0) {
      issues.push({
        field: `items[${index}].productName`,
        message: 'El nombre del producto es obligatorio.',
      });
    }

    if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
      issues.push({
        field: `items[${index}].quantity`,
        message: 'La cantidad debe ser un número entero mayor que cero.',
      });
    }

    if (!Number.isFinite(item.unitPrice) || item.unitPrice < 0) {
      issues.push({
        field: `items[${index}].unitPrice`,
        message: 'El precio unitario debe ser un valor igual o mayor que cero.',
      });
    }
  });

  return {
    valid: issues.length === 0,
    issues,
  };
}

export function getCreateOrderTotal(input: CreateOrderInput): number {
  return calculateOrderTotal(input.items);
}

export function toCreateOrderRequest(
  input: CreateOrderInput,
): CreateOrderRequest {
  const normalized = createOrderInput(
    input.customerId,
    input.items,
    input.idempotencyKey,
  );

  return {
    customerId: normalized.customerId,
    items: normalized.items.map((item) => ({ ...item })),
    idempotencyKey: normalized.idempotencyKey,
  };
}

// === ARCHIVO: client/src/features/orders/model/update-order-input.ts ===
import type { OrderStatus } from './order';

export interface UpdateOrderRequest {
  status: string;
  expectedVersion: number;
}

export interface OrderUpdateDraft {
  status: OrderStatus;
  expectedVersion: number;
}

export interface UpdateOrderInput extends OrderUpdateDraft {
  orderId: string;
}

export interface UpdateOrderValidationIssue {
  field: 'orderId' | 'status' | 'expectedVersion';
  message: string;
}

export interface UpdateOrderValidationResult {
  valid: boolean;
  issues: UpdateOrderValidationIssue[];
}

export type UpdateOrderCommand = UpdateOrderInput;
export type UpdateOrderFormInput = OrderUpdateDraft;

// Construye el comando de actualización normalizando espacios del identificador y del estado.
export function createUpdateOrderInput(
  orderId: string,
  status: OrderStatus,
  expectedVersion: number,
): UpdateOrderInput {
  return {
    orderId: orderId.trim(),
    status: status.trim(),
    expectedVersion,
  };
}

// Valida el comando antes de enviarlo: identificador presente, estado presente y versión esperada entera no negativa.
export function validateUpdateOrderInput(
  input: UpdateOrderInput,
): UpdateOrderValidationResult {
  const issues: UpdateOrderValidationIssue[] = [];

  if (input.orderId.trim().length === 0) {
    issues.push({
      field: 'orderId',
      message: 'No fue posible identificar la orden que se desea actualizar.',
    });
  }

  if (input.status.trim().length === 0) {
    issues.push({
      field: 'status',
      message: 'Selecciona el nuevo estado de la orden.',
    });
  }

  if (!Number.isInteger(input.expectedVersion) || input.expectedVersion < 0) {
    issues.push({
      field: 'expectedVersion',
      message: 'La versión esperada debe ser un número entero no negativo.',
    });
  }

  return {
    valid: issues.length === 0,
    issues,
  };
}

// Indica si la versión conocida por la vista coincide con la versión esperada por el servidor (control optimista).
export function hasCurrentOrderVersion(
  input: UpdateOrderInput,
  currentVersion: number,
): boolean {
  return input.expectedVersion === currentVersion;
}

// Convierte el comando interno al cuerpo que el contrato HTTP espera para PUT /orders/{orderId}.
export function toUpdateOrderRequest(input: UpdateOrderInput): UpdateOrderRequest {
  return {
    status: input.status.trim(),
    expectedVersion: input.expectedVersion,
  };
}

// === ARCHIVO: client/src/features/orders/ports/order-creator-gateway.ts ===
import type { CreateOrderInput } from '../model/create-order-input';
import type { Order } from '../model/order';

export interface OrderCreatorGateway {
  createOrder(input: CreateOrderInput): Promise<Order>;
}

export type CreateOrderGateway = OrderCreatorGateway;
export type OrderCreationGateway = OrderCreatorGateway;
export type CreateOrderOperation = OrderCreatorGateway['createOrder'];

export const ORDER_CREATOR_GATEWAY = Symbol.for(
  'orders.order-creator-gateway',
);

export function isOrderCreatorGateway(
  value: unknown,
): value is OrderCreatorGateway {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Partial<OrderCreatorGateway>;
  return typeof candidate.createOrder === 'function';
}

export async function executeOrderCreation(
  gateway: OrderCreatorGateway,
  input: CreateOrderInput,
): Promise<Order> {
  return gateway.createOrder({
    customerId: input.customerId,
    items: input.items.map((item) => ({ ...item })),
    idempotencyKey: input.idempotencyKey,
  });
}

// === ARCHIVO: client/src/features/orders/ports/order-reader-gateway.ts ===
import type { Order } from '../model/order';

export interface OrderReaderGateway {
  getOrder(orderId: string): Promise<Order>;
}

export type OrderLoaderGateway = OrderReaderGateway;
export type OrderByIdReaderGateway = OrderReaderGateway;
export type GetOrderOperation = OrderReaderGateway['getOrder'];

export const ORDER_READER_GATEWAY = Symbol.for('orders.order-reader-gateway');

export function isOrderReaderGateway(
  value: unknown,
): value is OrderReaderGateway {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Partial<OrderReaderGateway>;
  return typeof candidate.getOrder === 'function';
}

export async function executeOrderRead(
  gateway: OrderReaderGateway,
  orderId: string,
): Promise<Order> {
  const normalizedOrderId = orderId.trim();

  if (normalizedOrderId.length === 0) {
    throw new TypeError('La identidad de la orden es obligatoria.');
  }

  return gateway.getOrder(normalizedOrderId);
}

// === ARCHIVO: client/src/features/orders/ports/order-updater-gateway.ts ===
import type { UpdateOrderInput } from '../model/update-order-input';
import type { Order } from '../model/order';

export interface OrderUpdaterGateway {
  updateOrder(input: UpdateOrderInput): Promise<Order>;
}

export type OrderEditorGateway = OrderUpdaterGateway;
export type OptimisticOrderUpdaterGateway = OrderUpdaterGateway;
export type UpdateOrderOperation = OrderUpdaterGateway['updateOrder'];

export const ORDER_UPDATER_GATEWAY = Symbol.for(
  'orders.order-updater-gateway',
);

export function isOrderUpdaterGateway(
  value: unknown,
): value is OrderUpdaterGateway {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Partial<OrderUpdaterGateway>;
  return typeof candidate.updateOrder === 'function';
}

export async function executeOrderUpdate(
  gateway: OrderUpdaterGateway,
  input: UpdateOrderInput,
): Promise<Order> {
  if (input.orderId.trim().length === 0) {
    throw new TypeError('La identidad de la orden es obligatoria.');
  }

  if (!Number.isInteger(input.expectedVersion) || input.expectedVersion < 0) {
    throw new RangeError('La versión esperada de la orden no es válida.');
  }

  return gateway.updateOrder({
    orderId: input.orderId.trim(),
    status: input.status.trim(),
    expectedVersion: input.expectedVersion,
  });
}

// === ARCHIVO: client/src/features/orders/components/OrderCreateForm.tsx ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { useId, useRef, useState } from 'react';
import type { FormEvent } from 'react';

import type {
  CreateOrderItemInput,
  CreateOrderInput,
} from '../model/create-order-input';
import type { Order, OrderItemFormValue } from '../model/order';
import type { OrderCreatorGateway } from '../ports/order-creator-gateway';

export interface OrderCreateFormProps {
  creator: OrderCreatorGateway;
}

type SubmissionState = 'idle' | 'submitting' | 'success' | 'error';

const EMPTY_ITEM: OrderItemFormValue = {
  productName: '',
  quantity: '1',
  unitPrice: '',
};

interface ParsedItems {
  items: CreateOrderItemInput[];
  issues: string[];
}

function createIdempotencyKey(): string {
  const cryptoApi: Crypto | undefined = globalThis.crypto;
  if (cryptoApi && typeof cryptoApi.randomUUID === 'function') {
    return cryptoApi.randomUUID();
  }
  return `order-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 10)}`;
}

function toErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }
  if (typeof error === 'string' && error.trim().length > 0) {
    return error;
  }
  return fallback;
}

function parseItems(values: OrderItemFormValue[]): ParsedItems {
  const items: CreateOrderItemInput[] = [];
  const issues: string[] = [];

  values.forEach((value, index) => {
    const position = index + 1;
    const productName = value.productName.trim();
    const quantity = Number(value.quantity);
    const unitPrice = Number(value.unitPrice);
    const hasValidQuantity = Number.isInteger(quantity) && quantity > 0;
    const hasValidPrice =
      value.unitPrice.trim().length > 0 &&
      Number.isFinite(unitPrice) &&
      unitPrice >= 0;

    if (productName.length === 0) {
      issues.push(`El producto ${position} es obligatorio.`);
    }
    if (!hasValidQuantity) {
      issues.push(
        `La cantidad del producto ${position} debe ser un entero mayor que cero.`,
      );
    }
    if (!hasValidPrice) {
      issues.push(
        `El precio unitario del producto ${position} debe ser un número mayor o igual que cero.`,
      );
    }

    if (productName.length > 0 && hasValidQuantity && hasValidPrice) {
      items.push({ productName, quantity, unitPrice });
    }
  });

  return { items, issues };
}

export function OrderCreateForm({
  creator,
}: OrderCreateFormProps): JSX.Element {
  throw new Error('TODO(reto): OrderCreateForm');
}

// === ARCHIVO: client/src/features/orders/components/OrderEditForm.tsx ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import type { FormEvent } from 'react';

import type { Order } from '../model/order';
import type { UpdateOrderInput } from '../model/update-order-input';
import type { OrderReaderGateway } from '../ports/order-reader-gateway';
import type { OrderUpdaterGateway } from '../ports/order-updater-gateway';

export interface OrderEditFormProps {
  orderId: string;
  reader: OrderReaderGateway;
  updater: OrderUpdaterGateway;
}

type LoadState = 'loading' | 'ready' | 'not-found' | 'error';
type SaveState = 'idle' | 'saving' | 'success' | 'conflict' | 'error';

const NOT_FOUND_IDENTITIES = [
  'OrderNotFoundError',
  'ORDER_NOT_FOUND',
  'NotFoundError',
  'NotFound',
];

const CONFLICT_IDENTITIES = [
  'OrderVersionConflictError',
  'OrderConflictError',
  'ORDER_VERSION_CONFLICT',
  'VERSION_CONFLICT',
  'ConflictError',
  'Conflict',
];

function readErrorIdentities(error: unknown): string[] {
  if (typeof error !== 'object' || error === null) {
    return [];
  }

  const identities: string[] = [];
  const { name, code } = error as { name?: unknown; code?: unknown };

  if (typeof name === 'string') {
    identities.push(name);
  }
  if (typeof code === 'string') {
    identities.push(code);
  }

  const constructorName = (error as { constructor?: { name?: unknown } })
    .constructor?.name;
  if (typeof constructorName === 'string') {
    identities.push(constructorName);
  }

  return identities;
}

function matchesIdentity(
  error: unknown,
  expected: readonly string[],
): boolean {
  return readErrorIdentities(error).some((identity) =>
    expected.includes(identity),
  );
}

function isNotFoundError(error: unknown): boolean {
  return matchesIdentity(error, NOT_FOUND_IDENTITIES);
}

function isVersionConflictError(error: unknown): boolean {
  return matchesIdentity(error, CONFLICT_IDENTITIES);
}

function toErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }
  if (typeof error === 'string' && error.trim().length > 0) {
    return error;
  }
  return fallback;
}

export function OrderEditForm({
  orderId,
  reader,
  updater,
}: OrderEditFormProps): JSX.Element {
  throw new Error('TODO(reto): OrderEditForm');
}

// === ARCHIVO: client/src/features/orders/components/OrderDeleteAction.tsx ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { useRef, useState } from 'react';

import type { OrderDeleterGateway } from '../ports/order-deleter-gateway';

export interface OrderDeleteActionProps {
  orderId: string;
  deleter: OrderDeleterGateway;
  onDeleted: (orderId: string) => void;
}

function toErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }
  if (typeof error === 'string' && error.trim().length > 0) {
    return error;
  }
  return fallback;
}

export function OrderDeleteAction({
  orderId,
  deleter,
  onDeleted,
}: OrderDeleteActionProps): JSX.Element {
  throw new Error('TODO(reto): OrderDeleteAction');
}

// === ARCHIVO: client/src/features/orders/ports/order-deleter-gateway.ts ===
import type { Order } from '../model/order';

export interface OrderDeleterGateway {
  deleteOrder(orderId: string): Promise<void>;
}

export type OrderDeletionGateway = OrderDeleterGateway;
export type OrderRemoverGateway = OrderDeleterGateway;
export type DeleteOrderOperation = OrderDeleterGateway['deleteOrder'];

export interface OrderDeletionConfirmation {
  orderId: string;
  deleted: true;
}

export const ORDER_DELETER_GATEWAY = Symbol.for(
  'orders.order-deleter-gateway',
);

export const DELETE_ORDER_GATEWAY = ORDER_DELETER_GATEWAY;

export function isOrderDeleterGateway(
  value: unknown,
): value is OrderDeleterGateway {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Partial<OrderDeleterGateway>;
  return typeof candidate.deleteOrder === 'function';
}

export async function executeOrderDeletion(
  gateway: OrderDeleterGateway,
  orderId: string,
): Promise<void> {
  const normalizedOrderId = orderId.trim();

  if (normalizedOrderId.length === 0) {
    throw new TypeError('La identidad de la orden es obligatoria.');
  }

  await gateway.deleteOrder(normalizedOrderId);
}

export const executeOrderDelete = executeOrderDeletion;

export function deletionConfirmationFor(
  order: Order,
): OrderDeletionConfirmation {
  return {
    orderId: order.orderId,
    deleted: true,
  };
}

// === ARCHIVO: client/src/features/orders/ports/order-lister-gateway.ts ===
import type { OrderListResponse } from '../model/order';

export interface OrderListerGateway {
  listOrders(nextToken?: string): Promise<OrderListResponse>;
}

export type OrderListGateway = OrderListerGateway;
export type OrdersReaderGateway = OrderListerGateway;
export type ListOrdersOperation = OrderListerGateway['listOrders'];

export interface OrderListPage {
  orders: OrderListResponse['orders'];
  nextToken?: string;
  hasNextPage: boolean;
}

export const ORDER_LISTER_GATEWAY = Symbol.for(
  'orders.order-lister-gateway',
);

export const ORDER_LIST_GATEWAY = ORDER_LISTER_GATEWAY;

export function isOrderListerGateway(
  value: unknown,
): value is OrderListerGateway {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Partial<OrderListerGateway>;
  return typeof candidate.listOrders === 'function';
}

function normalizeNextToken(nextToken?: string): string | undefined {
  if (nextToken === undefined) {
    return undefined;
  }

  const normalizedToken = nextToken.trim();
  return normalizedToken.length > 0 ? normalizedToken : undefined;
}

export async function executeOrderListing(
  gateway: OrderListerGateway,
  nextToken?: string,
): Promise<OrderListResponse> {
  return gateway.listOrders(normalizeNextToken(nextToken));
}

export const executeOrderList = executeOrderListing;

export function toOrderListPage(
  response: OrderListResponse,
): OrderListPage {
  return {
    orders: response.orders,
    nextToken: response.nextToken,
    hasNextPage:
      typeof response.nextToken === 'string' &&
      response.nextToken.trim().length > 0,
  };
}

// === ARCHIVO: client/src/shared/http/http-client.ts ===
export type HttpQueryValue =
  | string
  | number
  | boolean
  | null
  | undefined;

export interface HttpRequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  query?: Record<string, HttpQueryValue>;
  timeoutMs?: number;
}

export interface HttpClientOptions {
  baseUrl?: string;
  timeoutMs?: number;
  timeout?: number;
  headers?: HeadersInit;
  fetchImplementation?: typeof fetch;
}

export interface HttpErrorOptions {
  status?: number;
  code?: string;
  details?: string[];
  payload?: unknown;
  url?: string;
}

export class HttpError extends Error {
  readonly status: number;
  readonly statusCode: number;
  readonly code: string;
  readonly details: string[];
  readonly payload?: unknown;
  readonly url?: string;

  constructor(message: string, options: HttpErrorOptions = {}) {
    super(message);
    this.name = 'HttpError';
    this.status = options.status ?? 0;
    this.statusCode = this.status;
    this.code = options.code ?? 'HTTP_ERROR';
    this.details = options.details ?? [];
    this.payload = options.payload;
    this.url = options.url;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class HttpTimeoutError extends HttpError {
  readonly timeoutMs: number;

  constructor(timeoutMs: number, url: string) {
    super(`La solicitud HTTP superó el tiempo límite de ${timeoutMs} ms.`, {
      status: 0,
      code: 'HTTP_TIMEOUT',
      url,
    });
    this.name = 'HttpTimeoutError';
    this.timeoutMs = timeoutMs;
  }
}

export class HttpAbortError extends HttpError {
  constructor(url: string) {
    super('La solicitud HTTP fue cancelada.', {
      status: 0,
      code: 'HTTP_ABORTED',
      url,
    });
    this.name = 'HttpAbortError';
  }
}

export function isHttpError(value: unknown): value is HttpError {
  return value instanceof HttpError;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isBodyInit(value: unknown): value is BodyInit {
  if (typeof value === 'string') {
    return true;
  }

  if (typeof Blob !== 'undefined' && value instanceof Blob) {
    return true;
  }

  if (typeof FormData !== 'undefined' && value instanceof FormData) {
    return true;
  }

  if (
    typeof URLSearchParams !== 'undefined' &&
    value instanceof URLSearchParams
  ) {
    return true;
  }

  return (
    value instanceof ArrayBuffer ||
    ArrayBuffer.isView(value)
  );
}

function readErrorDetails(payload: unknown): string[] {
  if (!isRecord(payload) || !Array.isArray(payload.details)) {
    return [];
  }

  return payload.details.filter(
    (detail): detail is string => typeof detail === 'string',
  );
}

function readErrorMessage(
  payload: unknown,
  fallback: string,
): string {
  if (isRecord(payload) && typeof payload.message === 'string') {
    const message = payload.message.trim();
    if (message.length > 0) {
      return message;
    }
  }

  return fallback;
}

function readErrorCode(payload: unknown, status: number): string {
  if (isRecord(payload) && typeof payload.code === 'string') {
    const code = payload.code.trim();
    if (code.length > 0) {
      return code;
    }
  }

  return `HTTP_${status}`;
}

export class HttpClient {
  private readonly baseUrl: string;
  private readonly defaultTimeoutMs: number;
  private readonly defaultHeaders: HeadersInit;
  private readonly fetchImplementation: typeof fetch;

  constructor(baseUrl?: string, options?: Omit<HttpClientOptions, 'baseUrl'>);
  constructor(options?: HttpClientOptions);
  constructor(
    baseUrlOrOptions: string | HttpClientOptions = {},
    options: Omit<HttpClientOptions, 'baseUrl'> = {},
  ) {
    const resolvedOptions: HttpClientOptions =
      typeof baseUrlOrOptions === 'string'
        ? { ...options, baseUrl: baseUrlOrOptions }
        : baseUrlOrOptions;

    this.baseUrl = (resolvedOptions.baseUrl ?? '').replace(/\/+$/, '');
    this.defaultTimeoutMs =
      resolvedOptions.timeoutMs ??
      resolvedOptions.timeout ??
      10_000;
    this.defaultHeaders = resolvedOptions.headers ?? {};

    const customFetch = resolvedOptions.fetchImplementation;
    this.fetchImplementation =
      customFetch ??
      ((input: RequestInfo | URL, init?: RequestInit) =>
        fetch(input, init));
  }

  async request<TResponse>(
    path: string,
    options: HttpRequestOptions = {},
  ): Promise<TResponse> {
    const {
      body: rawBody,
      headers: headersInit,
      query,
      signal: externalSignal,
      timeoutMs,
      ...requestInit
    } = options;

    const url = this.buildUrl(path, query);
    const headers = new Headers(this.defaultHeaders);

    new Headers(headersInit).forEach((value, key) => {
      headers.set(key, value);
    });

    if (!headers.has('Accept')) {
      headers.set('Accept', 'application/json');
    }

    const body = this.serializeBody(rawBody, headers);
    const controller = new AbortController();
    const effectiveTimeout = timeoutMs ?? this.defaultTimeoutMs;
    let timedOut = false;

    const abortFromCaller = () => {
      controller.abort();
    };

    if (externalSignal?.aborted) {
      controller.abort();
    } else {
      externalSignal?.addEventListener('abort', abortFromCaller, {
        once: true,
      });
    }

    const timer =
      effectiveTimeout > 0
        ? globalThis.setTimeout(() => {
            timedOut = true;
            controller.abort();
          }, effectiveTimeout)
        : undefined;

    try {
      const response = await this.fetchImplementation(url, {
        ...requestInit,
        headers,
        body,
        signal: controller.signal,
      });

      const payload = await this.parseResponse(response, url);

      if (!response.ok) {
        const fallback =
          response.statusText.trim().length > 0
            ? response.statusText
            : `La solicitud HTTP falló con estado ${response.status}.`;

        throw new HttpError(readErrorMessage(payload, fallback), {
          status: response.status,
          code: readErrorCode(payload, response.status),
          details: readErrorDetails(payload),
          payload,
          url,
        });
      }

      return payload as TResponse;
    } catch (error: unknown) {
      if (error instanceof HttpError) {
        throw error;
      }

      if (timedOut) {
        throw new HttpTimeoutError(effectiveTimeout, url);
      }

      if (externalSignal?.aborted) {
        throw new HttpAbortError(url);
      }

      if (
        error instanceof DOMException &&
        error.name === 'AbortError'
      ) {
        throw new HttpAbortError(url);
      }

      const message =
        error instanceof Error && error.message.trim().length > 0
          ? error.message
          : 'No fue posible comunicarse con el servicio de órdenes.';

      throw new HttpError(message, {
        status: 0,
        code: 'NETWORK_ERROR',
        url,
      });
    } finally {
      if (timer !== undefined) {
        globalThis.clearTimeout(timer);
      }
      externalSignal?.removeEventListener('abort', abortFromCaller);
    }
  }

  get<TResponse>(
    path: string,
    options: HttpRequestOptions = {},
  ): Promise<TResponse> {
    return this.request<TResponse>(path, {
      ...options,
      method: 'GET',
    });
  }

  post<TResponse>(
    path: string,
    body?: unknown,
    options: HttpRequestOptions = {},
  ): Promise<TResponse> {
    return this.request<TResponse>(path, {
      ...options,
      method: 'POST',
      body,
    });
  }

  put<TResponse>(
    path: string,
    body?: unknown,
    options: HttpRequestOptions = {},
  ): Promise<TResponse> {
    return this.request<TResponse>(path, {
      ...options,
      method: 'PUT',
      body,
    });
  }

  patch<TResponse>(
    path: string,
    body?: unknown,
    options: HttpRequestOptions = {},
  ): Promise<TResponse> {
    return this.request<TResponse>(path, {
      ...options,
      method: 'PATCH',
      body,
    });
  }

  delete<TResponse = void>(
    path: string,
    options: HttpRequestOptions = {},
  ): Promise<TResponse> {
    return this.request<TResponse>(path, {
      ...options,
      method: 'DELETE',
    });
  }

  private buildUrl(
    path: string,
    query?: Record<string, HttpQueryValue>,
  ): string {
    const trimmedPath = path.trim();
    const isAbsolute = /^https?:\/\//i.test(trimmedPath);
    const baseUrl = isAbsolute
      ? trimmedPath
      : `${this.baseUrl}${
          trimmedPath.startsWith('/')
            ? trimmedPath
            : `/${trimmedPath}`
        }`;

    if (!query) {
      return baseUrl;
    }

    const parameters = new URLSearchParams();

    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        parameters.append(key, String(value));
      }
    });

    const serializedQuery = parameters.toString();
    if (serializedQuery.length === 0) {
      return baseUrl;
    }

    const separator = baseUrl.includes('?') ? '&' : '?';
    return `${baseUrl}${separator}${serializedQuery}`;
  }

  private serializeBody(
    body: unknown,
    headers: Headers,
  ): BodyInit | null | undefined {
    if (body === undefined || body === null) {
      return body;
    }

    if (isBodyInit(body)) {
      return body;
    }

    if (!headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }

    return JSON.stringify(body);
  }

  private async parseResponse(
    response: Response,
    url: string,
  ): Promise<unknown> {
    if (response.status === 204) {
      return undefined;
    }

    const text = await response.text();
    if (text.trim().length === 0) {
      return undefined;
    }

    const contentType = response.headers.get('Content-Type') ?? '';
    const looksLikeJson =
      contentType.toLowerCase().includes('json') ||
      text.startsWith('{') ||
      text.startsWith('[');

    if (!looksLikeJson) {
      return text;
    }

    try {
      return JSON.parse(text) as unknown;
    } catch {
      if (!response.ok) {
        return text;
      }

      throw new HttpError(
        'El servicio respondió con un documento JSON inválido.',
        {
          status: response.status,
          code: 'INVALID_JSON_RESPONSE',
          url,
        },
      );
    }
  }
}

export class FetchHttpClient extends HttpClient {}

export function createHttpClient(
  baseUrl?: string,
  options?: Omit<HttpClientOptions, 'baseUrl'>,
): HttpClient;
export function createHttpClient(
  options?: HttpClientOptions,
): HttpClient;
export function createHttpClient(
  baseUrlOrOptions: string | HttpClientOptions = {},
  options: Omit<HttpClientOptions, 'baseUrl'> = {},
): HttpClient {
  return typeof baseUrlOrOptions === 'string'
    ? new HttpClient(baseUrlOrOptions, options)
    : new HttpClient(baseUrlOrOptions);
}

// === ARCHIVO: client/src/features/orders/adapters/http-order-gateway.ts ===
import type {
  CreateOrderInput,
  CreateOrderRequest,
} from '../model/create-order-input';
import type {
  ErrorResponse,
  Order,
  OrderItem,
  OrderListResponse,
} from '../model/order';
import type { UpdateOrderInput } from '../model/update-order-input';
import type { OrderCreatorGateway } from '../ports/order-creator-gateway';
import type { OrderDeleterGateway } from '../ports/order-deleter-gateway';
import type { OrderListerGateway } from '../ports/order-lister-gateway';
import type { OrderReaderGateway } from '../ports/order-reader-gateway';
import type { OrderUpdaterGateway } from '../ports/order-updater-gateway';
import type { HttpClient, HttpError } from '../../../shared/http/http-client';

const DEFAULT_ORDERS_PATH = '/orders';
const CREATE_ERROR_MESSAGE =
  'No fue posible crear la orden. Revisa los datos e inténtalo de nuevo.';
const LIST_ERROR_MESSAGE = 'No fue posible cargar las órdenes.';
const READ_ERROR_MESSAGE = 'No fue posible cargar la orden solicitada.';
const UPDATE_ERROR_MESSAGE =
  'No fue posible actualizar la orden. Inténtalo de nuevo.';
const DELETE_ERROR_MESSAGE = 'No fue posible eliminar la orden.';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

interface UpdateOrderRequest {
  status: string;
  expectedVersion: number;
}

interface HttpErrorMetadata {
  name?: unknown;
  message?: unknown;
  status?: unknown;
  statusCode?: unknown;
  code?: unknown;
  details?: unknown;
}

interface HttpRequestDescriptor {
  method: HttpMethod;
  path: string;
  body?: unknown;
}

type HttpInvoker = (
  method: HttpMethod,
  path: string,
  body?: unknown,
) => Promise<unknown>;

export interface HttpOrderGatewayOptions {
  basePath?: string;
}

export class HttpOrderGateway
  implements
    OrderCreatorGateway,
    OrderReaderGateway,
    OrderUpdaterGateway,
    OrderDeleterGateway,
    OrderListerGateway
{
  private readonly invoker: HttpInvoker;
  private readonly basePath: string;

  constructor(httpClient: HttpClient, options: HttpOrderGatewayOptions = {}) {
    this.invoker = createHttpInvoker(httpClient);
    this.basePath = normalizeBasePath(options.basePath ?? DEFAULT_ORDERS_PATH);
  }

  async createOrder(input: CreateOrderInput): Promise<Order> {
    const request: CreateOrderRequest = {
      customerId: input.customerId,
      items: input.items.map((item) => ({
        productName: item.productName,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
      })),
      idempotencyKey: input.idempotencyKey,
    };
    const payload = await this.send(
      'POST',
      this.basePath,
      request,
      CREATE_ERROR_MESSAGE,
    );
    return toOrder(payload);
  }

  async listOrders(nextToken?: string): Promise<OrderListResponse> {
    const path = buildListPath(this.basePath, nextToken);
    const payload = await this.send('GET', path, undefined, LIST_ERROR_MESSAGE);
    return toOrderListResponse(payload);
  }

  async getOrder(orderId: string): Promise<Order> {
    const path = buildOrderPath(this.basePath, orderId);
    const payload = await this.send('GET', path, undefined, READ_ERROR_MESSAGE);
    return toOrder(payload);
  }

  async updateOrder(input: UpdateOrderInput): Promise<Order> {
    const request: UpdateOrderRequest = {
      status: input.status,
      expectedVersion: input.expectedVersion,
    };
    const path = buildOrderPath(this.basePath, input.orderId);
    const payload = await this.send(
      'PUT',
      path,
      request,
      UPDATE_ERROR_MESSAGE,
    );
    return toOrder(payload);
  }

  async deleteOrder(orderId: string): Promise<void> {
    const path = buildOrderPath(this.basePath, orderId);
    await this.send('DELETE', path, undefined, DELETE_ERROR_MESSAGE);
  }

  private async send(
    method: HttpMethod,
    path: string,
    body: unknown,
    fallbackMessage: string,
  ): Promise<unknown> {
    try {
      return await this.invoker(method, path, body);
    } catch (error) {
      throw normalizeHttpError(error, fallbackMessage);
    }
  }
}

export type OrdersHttpGateway = HttpOrderGateway;
export type HttpOrderGateways = HttpOrderGateway;

export function createHttpOrderGateway(
  httpClient: HttpClient,
  options?: HttpOrderGatewayOptions,
): HttpOrderGateway {
  return new HttpOrderGateway(httpClient, options);
}

function createHttpInvoker(client: HttpClient): HttpInvoker {
  const target = client as unknown as Record<string, unknown>;

  return async (method, path, body) => {
    const operation = target[method.toLowerCase()];

    if (typeof operation === 'function') {
      if (method === 'GET' || method === 'DELETE') {
        const readOperation = operation as (path: string) => Promise<unknown>;
        return readOperation.call(client, path);
      }

      const writeOperation = operation as (
        path: string,
        body: unknown,
      ) => Promise<unknown>;
      return writeOperation.call(client, path, body);
    }

    const request = target.request;

    if (typeof request === 'function') {
      const descriptor: HttpRequestDescriptor = { method, path, body };
      const requestOperation = request as (
        descriptor: HttpRequestDescriptor,
      ) => Promise<unknown>;
      return requestOperation.call(client, descriptor);
    }

    throw new Error(
      'El cliente HTTP inyectado no expone operaciones para invocar el API de órdenes.',
    );
  };
}

function buildListPath(basePath: string, nextToken?: string): string {
  if (typeof nextToken !== 'string' || nextToken.trim().length === 0) {
    return basePath;
  }

  return `${basePath}?nextToken=${encodeURIComponent(nextToken.trim())}`;
}

function buildOrderPath(basePath: string, orderId: string): string {
  const normalizedOrderId = orderId.trim();

  if (normalizedOrderId.length === 0) {
    throw new TypeError('La identidad de la orden es obligatoria.');
  }

  return `${basePath}/${encodeURIComponent(normalizedOrderId)}`;
}

function normalizeBasePath(basePath: string): string {
  const trimmed = basePath.trim();

  if (trimmed.length === 0) {
    return DEFAULT_ORDERS_PATH;
  }

  const withLeadingSlash = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return withLeadingSlash.endsWith('/')
    ? withLeadingSlash.slice(0, -1)
    : withLeadingSlash;
}

function toOrder(payload: unknown): Order {
  if (!isRecord(payload)) {
    throw new Error('El API devolvió una orden con un formato inesperado.');
  }

  return {
    orderId: readRequiredString(payload.orderId, 'orderId'),
    customerId: readRequiredString(payload.customerId, 'customerId'),
    items: toOrderItems(payload.items),
    total: readFiniteNumber(payload.total, 'total'),
    status: readRequiredString(payload.status, 'status'),
    version: readInteger(payload.version, 'version'),
    createdAt: readRequiredString(payload.createdAt, 'createdAt'),
    updatedAt: readRequiredString(payload.updatedAt, 'updatedAt'),
  };
}

function toOrderItems(payload: unknown): OrderItem[] {
  if (!Array.isArray(payload)) {
    throw new Error('El API devolvió una orden sin el detalle de productos.');
  }

  return payload.map((item, index) => {
    if (!isRecord(item)) {
      throw new Error(
        `El producto en la posición ${index + 1} tiene un formato inesperado.`,
      );
    }

    return {
      productName: readRequiredString(
        item.productName,
        `items[${index}].productName`,
      ),
      quantity: readFiniteNumber(item.quantity, `items[${index}].quantity`),
      unitPrice: readFiniteNumber(item.unitPrice, `items[${index}].unitPrice`),
    };
  });
}

function toOrderListResponse(payload: unknown): OrderListResponse {
  if (!isRecord(payload) || !Array.isArray(payload.orders)) {
    throw new Error('El API devolvió el listado de órdenes con un formato inesperado.');
  }

  const response: OrderListResponse = {
    orders: payload.orders.map((order) => toOrder(order)),
  };

  if (typeof payload.nextToken === 'string' && payload.nextToken.length > 0) {
    response.nextToken = payload.nextToken;
  }

  return response;
}

function normalizeHttpError(error: unknown, fallbackMessage: string): Error {
  if (!isHttpError(error)) {
    return error instanceof Error ? error : new Error(fallbackMessage);
  }

  const metadata = error as unknown as HttpErrorMetadata;
  const payload = readErrorPayload(error);
  const status = readStatusCode(metadata);
  const code = readNonEmptyString(metadata.code) ?? payload?.code;
  const normalized = new Error(
    resolveErrorMessage(status, code, fallbackMessage),
  ) as Error & HttpErrorMetadata;
  const name = readNonEmptyString(metadata.name);
  const details = readStringArray(metadata.details) ?? payload?.details;

  if (name !== undefined) {
    normalized.name = name;
  }

  if (status !== undefined) {
    normalized.status = status;
  }

  if (code !== undefined) {
    normalized.code = code;
  }

  if (details !== undefined) {
    normalized.details = details;
  }

  return normalized;
}

function isHttpError(error: unknown): error is HttpError {
  if (typeof error !== 'object' || error === null) {
    return false;
  }

  const candidate = error as Record<string, unknown>;
  return (
    'status' in candidate || 'statusCode' in candidate || 'code' in candidate
  );
}

function readErrorPayload(error: unknown): ErrorResponse | null {
  if (!isRecord(error)) {
    return null;
  }

  const candidates: unknown[] = [
    error.payload,
    error.body,
    error.data,
    error.error,
  ];

  for (const candidate of candidates) {
    if (
      isRecord(candidate) &&
      typeof candidate.code === 'string' &&
      typeof candidate.message === 'string'
    ) {
      const details = readStringArray(candidate.details);
      return details === undefined
        ? { code: candidate.code, message: candidate.message }
        : { code: candidate.code, message: candidate.message, details };
    }
  }

  return null;
}

function readStatusCode(metadata: HttpErrorMetadata): number | undefined {
  const status = metadata.status ?? metadata.statusCode;
  return typeof status === 'number' && Number.isInteger(status)
    ? status
    : undefined;
}

function resolveErrorMessage(
  status: number | undefined,
  code: string | undefined,
  fallbackMessage: string,
): string {
  const normalizedCode = code?.toUpperCase();

  if (
    status === 409 ||
    status === 412 ||
    normalizedCode === 'CONFLICT' ||
    normalizedCode === 'VERSION_CONFLICT' ||
    normalizedCode === 'CONDITIONALCHECKFAILEDEXCEPTION'
  ) {
    return 'La orden cambió desde que la cargaste. Recarga los datos antes de volver a intentarlo.';
  }

  if (
    status === 404 ||
    normalizedCode === 'NOT_FOUND' ||
    normalizedCode === 'RESOURCENOTFOUNDEXCEPTION'
  ) {
    return 'La orden solicitada no existe o ya fue eliminada.';
  }

  if (status === 400 || status === 422) {
    return 'Los datos de la orden no son válidos. Revisa los campos e inténtalo de nuevo.';
  }

  if (status === 401 || status === 403) {
    return 'No tienes autorización para realizar esta operación.';
  }

  if (status !== undefined && status >= 500) {
    return 'El servicio de órdenes no está disponible en este momento. Inténtalo de nuevo más tarde.';
  }

  return fallbackMessage;
}

function readRequiredString(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new Error(`El campo ${field} de la orden no es válido.`);
  }

  return value;
}

function readFiniteNumber(value: unknown, field: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new Error(`El campo ${field} de la orden no es válido.`);
  }

  return value;
}

function readInteger(value: unknown, field: string): number {
  if (typeof value !== 'number' || !Number.isInteger(value)) {
    throw new Error(`El campo ${field} de la orden no es válido.`);
  }

  return value;
}

function readNonEmptyString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0
    ? value
    : undefined;
}

function readStringArray(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) {
    return undefined;
  }

  return value.every((item) => typeof item === 'string') ? [...value] : undefined;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

// === ARCHIVO: client/src/features/orders/components/OrderList.tsx ===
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

// === ARCHIVO: client/src/features/orders/pages/OrdersPage.tsx ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  OrderList,
  formatAmount,
  formatDateTime,
  type OrderListLoadState,
} from '../components/OrderList';
import { OrderCreateForm } from '../components/OrderCreateForm';
import { OrderDeleteAction } from '../components/OrderDeleteAction';
import { OrderEditForm } from '../components/OrderEditForm';
import type { CreateOrderInput } from '../model/create-order-input';
import type { Order, OrderListResponse } from '../model/order';
import type { UpdateOrderInput } from '../model/update-order-input';
import type { OrderCreatorGateway } from '../ports/order-creator-gateway';
import type { OrderDeleterGateway } from '../ports/order-deleter-gateway';
import type { OrderListerGateway } from '../ports/order-lister-gateway';
import type { OrderReaderGateway } from '../ports/order-reader-gateway';
import type { OrderUpdaterGateway } from '../ports/order-updater-gateway';

export interface OrdersPageProps {
  [key: string]: unknown;
  lister?: OrderListerGateway;
  creator?: OrderCreatorGateway;
  reader?: OrderReaderGateway;
  updater?: OrderUpdaterGateway;
  deleter?: OrderDeleterGateway;
  orderLister?: OrderListerGateway;
  orderCreator?: OrderCreatorGateway;
  orderReader?: OrderReaderGateway;
  orderUpdater?: OrderUpdaterGateway;
  orderDeleter?: OrderDeleterGateway;
  gateway?: unknown;
  ordersGateway?: unknown;
  apiBaseUrl?: string;
}

interface ResolvedGateways {
  lister: OrderListerGateway;
  creator: OrderCreatorGateway;
  reader: OrderReaderGateway;
  updater: OrderUpdaterGateway;
  deleter: OrderDeleterGateway;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function hasMethod(value: unknown, method: string): boolean {
  return isRecord(value) && typeof value[method] === 'function';
}

function findGatewayIn(source: unknown, method: string): object | undefined {
  if (hasMethod(source, method)) {
    return source as object;
  }

  if (!isRecord(source)) {
    return undefined;
  }

  for (const candidate of Object.values(source)) {
    if (hasMethod(candidate, method)) {
      return candidate as object;
    }
  }

  return undefined;
}

function findGateway<T>(
  method: string,
  sources: readonly unknown[],
): T | undefined {
  for (const source of sources) {
    const match = findGatewayIn(source, method);

    if (match) {
      return match as T;
    }
  }

  return undefined;
}

function readErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  if (typeof error === 'string' && error.trim().length > 0) {
    return error;
  }

  return fallback;
}

function isOrderLike(value: unknown): value is Order {
  return (
    isRecord(value) &&
    typeof value.orderId === 'string' &&
    typeof value.customerId === 'string' &&
    Array.isArray(value.items)
  );
}

function extractOrders(payload: unknown): Order[] {
  const candidates: unknown[] = Array.isArray(payload)
    ? payload
    : isRecord(payload) && Array.isArray(payload.orders)
      ? payload.orders
      : [];

  const orders = candidates.filter(isOrderLike);

  if (candidates.length > 0 && orders.length === 0) {
    throw new Error('El API devolvió un formato de órdenes no reconocido.');
  }

  return orders;
}

function resolveBaseUrl(explicit?: string): string {
  if (typeof explicit === 'string' && explicit.trim().length > 0) {
    return explicit.trim();
  }

  const fromEnvironment = import.meta.env.VITE_API_BASE_URL;

  if (
    typeof fromEnvironment === 'string' &&
    fromEnvironment.trim().length > 0
  ) {
    return fromEnvironment.trim();
  }

  return 'http://localhost:3000';
}

function buildHttpError(status: number, payload: unknown): Error {
  const apiMessage =
    isRecord(payload) && typeof payload.message === 'string'
      ? payload.message
      : null;
  const apiCode =
    isRecord(payload) && typeof payload.code === 'string'
      ? payload.code
      : null;
  const message =
    apiMessage ?? `La solicitud al API falló con estado ${status}.`;
  const error = new Error(apiCode ? `${message} (${apiCode})` : message);
  error.name = `HttpError${status}`;
  return error;
}

// Respaldo para montar la página de forma autónoma; en la composición normal
// los gateways llegan por props desde el adaptador HTTP de la feature.
function createHttpGatewaySet(baseUrl: string): ResolvedGateways {
  const root = baseUrl.replace(/\/+$/, '');

  async function request<T>(path: string, init?: RequestInit): Promise<T> {
    const headers = new Headers(init?.headers);
    headers.set('Accept', 'application/json');

    if (init?.body !== undefined && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }

    const response = await fetch(`${root}${path}`, { ...init, headers });
    const rawBody = await response.text();
    let payload: unknown = null;

    if (rawBody.length > 0) {
      try {
        payload = JSON.parse(rawBody);
      } catch {
        payload = null;
      }
    }

    if (!response.ok) {
      throw buildHttpError(response.status, payload);
    }

    return payload as T;
  }

  const lister = {
    listOrders: () => request<OrderListResponse>('/orders'),
  } as unknown as OrderListerGateway;

  const creator = {
    createOrder: (input: CreateOrderInput) =>
      request<Order>('/orders', {
        method: 'POST',
        body: JSON.stringify({
          customerId: input.customerId,
          items: input.items,
          idempotencyKey: input.idempotencyKey,
        }),
      }),
  } as unknown as OrderCreatorGateway;

  const reader = {
    getOrder: (orderId: string) =>
      request<Order>(`/orders/${encodeURIComponent(orderId)}`),
  } as unknown as OrderReaderGateway;

  const updater = {
    updateOrder: (input: UpdateOrderInput) =>
      request<Order>(`/orders/${encodeURIComponent(input.orderId)}`, {
        method: 'PUT',
        body: JSON.stringify({
          status: input.status,
          expectedVersion: input.expectedVersion,
        }),
      }),
  } as unknown as OrderUpdaterGateway;

  const deleter = {
    deleteOrder: (orderId: string) =>
      request<void>(`/orders/${encodeURIComponent(orderId)}`, {
        method: 'DELETE',
      }),
  } as unknown as OrderDeleterGateway;

  return { lister, creator, reader, updater, deleter };
}

export function OrdersPage(props: OrdersPageProps): import('react').JSX.Element | null {
  throw new Error('TODO(reto): OrdersPage');
}

export default OrdersPage;

// === ARCHIVO: client/src/app/config.ts ===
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

// === ARCHIVO: client/src/app/App.tsx ===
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

// === ARCHIVO: infra/versions.tf ===
terraform {
  required_version = ">= 1.9.0, < 2.0.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "= 5.100.0"
    }
  }
}

// === ARCHIVO: infra/providers.tf ===
provider "aws" {
  region = "us-east-1"
}

// === ARCHIVO: infra/modules/orders/variables.tf ===
# Entradas del módulo de persistencia de órdenes. El nombre físico de la tabla
# lo compone la raíz por entorno para evitar colisiones entre despliegues.

variable "table_name" {
  description = "Nombre físico de la tabla DynamoDB de órdenes. Debe incluir el entorno y respetar las reglas de nombres de DynamoDB."
  type        = string
  nullable    = false

  validation {
    condition     = length(trimspace(var.table_name)) >= 3 && length(trimspace(var.table_name)) <= 255
    error_message = "El nombre de la tabla debe tener entre 3 y 255 caracteres."
  }

  validation {
    condition     = can(regex("^[A-Za-z0-9_.-]+$", var.table_name))
    error_message = "El nombre de la tabla solo puede contener letras, números, guiones, guiones bajos y puntos."
  }
}

variable "environment" {
  description = "Entorno lógico del despliegue, por ejemplo dev, test o prod. Se incorpora a las etiquetas obligatorias del recurso."
  type        = string
  nullable    = false

  validation {
    condition     = length(trimspace(var.environment)) >= 2 && length(trimspace(var.environment)) <= 32
    error_message = "El entorno debe tener entre 2 y 32 caracteres."
  }

  validation {
    condition     = can(regex("^[a-z0-9][a-z0-9-]*[a-z0-9]$", var.environment))
    error_message = "El entorno solo puede contener minúsculas, números y guiones, sin comenzar ni terminar en guion."
  }
}

variable "tags" {
  description = "Etiquetas adicionales para clasificar la tabla por proyecto, propietario o centro de costos. No deben contener secretos."
  type        = map(string)
  default     = {}
  nullable    = false

  validation {
    condition     = length(var.tags) <= 40
    error_message = "Se permiten como máximo 40 etiquetas adicionales para dejar capacidad a las etiquetas obligatorias del módulo."
  }
}

// === ARCHIVO: infra/modules/orders/dynamodb.tf ===
# Este archivo es el único dueño de la tabla de órdenes. La composición raíz
# consume el módulo, pero no debe volver a declarar el recurso.

locals {
  # Las etiquetas obligatorias se aplican después de las etiquetas externas
  # para que Name y Environment no puedan ser sobrescritas accidentalmente.
  table_tags = merge(
    var.tags,
    {
      Name        = var.table_name
      Environment = var.environment
      ManagedBy   = "Terraform"
      Module      = "orders"
      Purpose     = "order-persistence"
    }
  )
}

resource "aws_dynamodb_table" "orders" {
  name         = var.table_name
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "orderId"
  table_class  = "STANDARD"

  # El identificador se modela como cadena porque la API de órdenes expone
  # orderId como un identificador opaco, no como un valor numérico.
  attribute {
    name = "orderId"
    type = "S"
  }

  # Cifrado en reposo administrado por AWS, sin claves ni credenciales en código.
  server_side_encryption {
    enabled = true
  }

  # Permite restaurar la tabla a un punto anterior ante escrituras incorrectas.
  point_in_time_recovery {
    enabled = true
  }

  # En producción se protege contra borrados accidentales; en entornos
  # efímeros se permite destruir la infraestructura al finalizar las pruebas.
  deletion_protection_enabled = var.environment == "prod"

  tags = local.table_tags
}

// === ARCHIVO: infra/modules/orders/outputs.tf ===
# Salidas estables del módulo: la configuración de ejecución del API debe
# consumir estos valores en lugar de reconstruir manualmente el nombre o ARN.

output "table_name" {
  description = "Nombre físico de la tabla DynamoDB de órdenes creada por el módulo."
  value       = aws_dynamodb_table.orders.name
}

output "table_arn" {
  description = "ARN completo de la tabla de órdenes, útil para construir permisos IAM de mínimo privilegio."
  value       = aws_dynamodb_table.orders.arn
}

output "table_id" {
  description = "Identificador interno de la tabla, expuesto para referencias y verificaciones del despliegue."
  value       = aws_dynamodb_table.orders.id
}

// === ARCHIVO: infra/variables.tf ===
# Entradas de la composición raíz. Los valores concretos del entorno se
# suministran con -var-file; los secretos y las credenciales quedan fuera.

variable "region" {
  description = "Región AWS objetivo de la composición. Debe coincidir con la región del proveedor y con la configuración del backend remoto."
  type        = string
  default     = "us-east-1"
  nullable    = false

  validation {
    condition     = can(regex("^[a-z]{2}(-[a-z0-9]+)+-[0-9]+$", var.region))
    error_message = "La región debe tener un identificador AWS válido, por ejemplo us-east-1."
  }
}

variable "table_name" {
  description = "Nombre físico de la tabla DynamoDB de órdenes para el entorno seleccionado. Debe ser único en la cuenta y región de destino."
  type        = string
  nullable    = false

  validation {
    condition     = length(trimspace(var.table_name)) >= 3 && length(trimspace(var.table_name)) <= 255
    error_message = "El nombre de la tabla debe tener entre 3 y 255 caracteres."
  }

  validation {
    condition     = can(regex("^[A-Za-z0-9_.-]+$", var.table_name))
    error_message = "El nombre de la tabla solo puede contener letras, números, guiones, guiones bajos y puntos."
  }
}

variable "environment" {
  description = "Nombre lógico del entorno, como dev, test o prod. Se utiliza en las etiquetas y debe coincidir con el archivo de variables seleccionado."
  type        = string
  nullable    = false

  validation {
    condition     = length(trimspace(var.environment)) >= 2 && length(trimspace(var.environment)) <= 32
    error_message = "El entorno debe tener entre 2 y 32 caracteres."
  }

  validation {
    condition     = can(regex("^[a-z0-9][a-z0-9-]*[a-z0-9]$", var.environment))
    error_message = "El entorno solo admite minúsculas, números y guiones, sin comenzar ni terminar en guion."
  }
}

variable "tags" {
  description = "Etiquetas adicionales de clasificación, como proyecto, propietario o centro de costos. No deben contener credenciales ni datos sensibles."
  type        = map(string)
  default     = {}
  nullable    = false

  validation {
    condition     = length(var.tags) <= 40
    error_message = "Se permiten como máximo 40 etiquetas adicionales para dejar capacidad a las etiquetas obligatorias del módulo."
  }

  validation {
    condition = alltrue([
      for key, value in var.tags :
      length(trimspace(key)) > 0 &&
      length(key) <= 128 &&
      length(trimspace(value)) > 0 &&
      length(value) <= 256
    ])
    error_message = "Las claves y los valores de las etiquetas no pueden estar vacíos; las claves admiten hasta 128 caracteres y los valores hasta 256."
  }
}

// === ARCHIVO: infra/README.md ===
# Infraestructura de ordenes en DynamoDB

Este directorio contiene la infraestructura como codigo del dominio de ordenes. Define una tabla DynamoDB mediante un modulo reutilizable y una composicion raiz que selecciona el entorno con archivos de variables y configura el backend remoto con un archivo parcial.

La tabla almacena ordenes cuyos atributos de negocio son el identificador (`orderId`), el nombre del producto, la cantidad y el precio. El esquema de infraestructura se concentra en la clave de particion y en los controles operativos de cifrado, recuperacion y etiquetado; no se declaran credenciales estaticas en ningun archivo Terraform.

## Alcance de la verificacion

El flujo permitido termina en el plan. Sirve para comprobar formato, inicializacion, validez de la configuracion, pruebas declarativas y cambios propuestos.

No ejecutes `terraform apply` ni `terraform destroy`. Tampoco confirmes un plan guardado ni agregues la opcion `-auto-approve`. Este reto no requiere aprovisionar recursos reales para validar su solucion.

## Requisitos

- Terraform 1.9 o una version compatible con la restriccion declarada en `versions.tf`.
- AWS Provider 5, resuelto mediante `required_providers`.
- Credenciales AWS suministradas por el mecanismo del entorno de ejecucion, como variables de entorno, un rol de instancia o una identidad federada.
- Acceso de lectura a los recursos necesarios para generar el plan y acceso al backend remoto configurado para el entorno.

No agregues `access_key`, `secret_key`, tokens, perfiles personales ni secretos a archivos `.tf`, `.tfvars` o `.hcl`.

## Estructura

- `main.tf`: composicion raiz e invocacion del modulo de ordenes.
- `variables.tf`: entradas comunes de la composicion.
- `outputs.tf`: salidas expuestas por la composicion.
- `backend.tf`: declaracion del backend parcial, sin fijar sus valores concretos.
- `versions.tf` y `providers.tf`: versiones requeridas y configuracion del proveedor.
- `modules/orders/dynamodb.tf`: unico propietario del recurso `aws_dynamodb_table`.
- `modules/orders/variables.tf`: contrato de entradas del modulo.
- `modules/orders/outputs.tf`: nombre, ARN e identificador de la tabla.
- `environments/dev/backend.hcl`: parametros no secretos del estado remoto de desarrollo.
- `environments/dev/terraform.tfvars`: valores del entorno de desarrollo.
- `tests/orders_table.tftest.hcl`: pruebas de la configuracion de la tabla.

El recurso DynamoDB no debe duplicarse en `main.tf`. La raiz compone el modulo y los consumidores obtienen los datos de la tabla desde sus salidas.

## Formato

Ejecuta los comandos desde el directorio que contiene `main.tf` y `backend.tf`. Para revisar el formato sin modificar archivos:

    terraform fmt -check -recursive

Si el comando informa diferencias, aplica unicamente el formateador y vuelve a ejecutar la comprobacion:

    terraform fmt -recursive
    terraform fmt -check -recursive

## Inicializacion con backend parcial

El bloque `backend` se completa durante la inicializacion. Para el entorno de desarrollo:

    terraform init -backend-config=environments/dev/backend.hcl

Este comando instala los proveedores, configura el estado remoto y prepara los modulos locales. El archivo de entorno aporta los parametros del backend, incluido el aislamiento del estado y sus controles de cifrado y bloqueo.

Cuando se cambia de entorno o de configuracion de backend en un mismo directorio de trabajo, reinicializa explicitamente:

    terraform init -reconfigure -backend-config=environments/dev/backend.hcl

La opcion `-reconfigure` evita reutilizar accidentalmente la configuracion de otro entorno. Si el backend no esta disponible o las credenciales no tienen acceso, detente y corrige el entorno; no conviertas el backend en local para ocultar el problema.

## Validacion

Despues de inicializar:

    terraform validate

La validacion comprueba referencias, tipos, bloques y argumentos sin generar un plan ni aplicar cambios. Tambien debe comprobarse que no existan archivos con credenciales incorporadas antes de compartir el resultado.

## Pruebas

Ejecuta la suite declarativa incluida en el proyecto:

    terraform test

La suite se ubica en `tests/orders_table.tftest.hcl` y verifica el contrato esperado de la tabla de ordenes. Los tests deben poder ejecutarse de forma repetible y sin depender de recursos creados manualmente. Si agregas casos, mantenlos aislados, con nombres descriptivos y sin secretos en variables o aserciones.

## Plan del entorno

Genera el plan de desarrollo con su archivo de variables:

    terraform plan -var-file=environments/dev/terraform.tfvars -out=tfplan

Revisa en la salida:

1. Que el unico recurso de tabla administrado sea el declarado por el modulo.
2. Que la clave de particion sea `orderId` y que el modo de capacidad sea bajo demanda.
3. Que el cifrado del lado del servidor y la recuperacion a un punto en el tiempo esten habilitados.
4. Que los nombres y etiquetas identifiquen el entorno sin colisiones.
5. Que las salidas entreguen el nombre y el ARN de la tabla sin reconstruirlos manualmente.
6. Que no aparezcan credenciales, valores sensibles innecesarios ni recursos ajenos al alcance.

Un plan puede mostrar cambios porque Terraform compara la configuracion con el estado y con la infraestructura observable. Eso no autoriza a aplicarlos. El archivo `tfplan` es un artefacto local: no lo confirmes en control de versiones ni lo distribuyas, porque puede contener datos sensibles.

## Secuencia completa de verificacion

Ejecuta esta secuencia y detente ante el primer error:

    terraform fmt -check -recursive
    terraform init -backend-config=environments/dev/backend.hcl
    terraform validate
    terraform test
    terraform plan -var-file=environments/dev/terraform.tfvars -out=tfplan

La evidencia esperada es formato valido, inicializacion correcta, configuracion valida, pruebas satisfactorias y un plan revisable. El flujo termina ahi: no existe un paso posterior de aprovisionamiento dentro de este reto.

// === ARCHIVO: infra/environments/dev/backend.hcl ===
# Configuración parcial del backend remoto para el entorno de desarrollo.
# Se aplica desde la raíz del proyecto durante la inicialización:
#
#   terraform init -reconfigure \
#     -backend-config="environments/dev/backend.hcl"
#
# El bucket y la tabla de bloqueo son prerrequisitos administrados fuera de
# esta configuración. El bucket debe tener versionado, cifrado y bloqueo de
# acceso público; la tabla DynamoDB debe usar "LockID" como clave de partición.
#
# Este archivo solo contiene parámetros no sensibles. Las credenciales se
# resuelven mediante la cadena estándar del proveedor AWS: variables de
# entorno, configuración local compartida o un rol de ejecución. No se deben
# agregar access keys, secret keys, tokens ni perfiles personales.

bucket         = "pragma-orders-terraform-state-dev"
key            = "orders/dev/terraform.tfstate"
region         = "us-east-1"
encrypt        = true
dynamodb_table = "pragma-orders-terraform-locks-dev"

# Separa los estados de workspaces no predeterminados sin cambiar la clave
# principal del workspace "default".
workspace_key_prefix = "workspaces"

# Reintentos acotados para errores transitorios del servicio de estado.
max_retries = 5

// === ARCHIVO: infra/environments/dev/terraform.tfvars ===
# Valores no sensibles para desplegar el entorno de desarrollo.
# Debe utilizarse desde la raíz del proyecto junto con el backend parcial:
#
#   terraform plan \
#     -var-file="environments/dev/terraform.tfvars"
#
# La autenticación corresponde al entorno de ejecución y no forma parte de
# este archivo. No se declaran access keys, secretos, tokens ni credenciales.

aws_region  = "us-east-1"
environment = "dev"

# Nombre físico de la tabla de órdenes. Incluye el entorno para evitar
# colisiones con otros despliegues y cumple las reglas validadas por el módulo.
table_name = "orders-dev"

# Etiquetas comunes para inventario, propiedad y seguimiento de costos.
# El módulo agrega además las etiquetas obligatorias del entorno y del recurso.
tags = {
  Application       = "orders-platform"
  Owner             = "platform-engineering"
  CostCenter        = "engineering-development"
  ManagedBy         = "terraform"
  Repository        = "orders-infrastructure"
  DataClassification = "internal"
}

// === ARCHIVO: infra/main.tf ===
# Composición raíz del entorno. El archivo del módulo conserva la propiedad
# exclusiva de la tabla; aquí solo se resuelven nombres y etiquetas comunes.
# El valor de table_name llega completo desde el archivo del entorno, por
# ejemplo orders-dev, de modo que cada despliegue tenga un nombre único.

locals {
  environment = lower(trimspace(var.environment))
  table_name  = trimspace(var.table_name)

  # Las etiquetas de gobierno se aplican después de las etiquetas recibidas
  # para que un archivo de variables no pueda reemplazar el entorno o el
  # origen de la infraestructura. var.tags queda disponible para proyecto,
  # propietario, centro de costos u otras clasificaciones del despliegue.
  common_tags = merge(
    var.tags,
    {
      Application = "orders-crud"
      Component   = "orders-persistence"
      Environment = local.environment
      ManagedBy   = "Terraform"
      Region      = var.region
    }
  )
}

module "orders" {
  source = "./modules/orders"

  table_name  = local.table_name
  environment = local.environment
  tags        = local.common_tags
}

// === ARCHIVO: infra/backend.tf ===
# Backend parcial: los valores concretos se suministran al inicializar cada
# entorno con terraform init -backend-config=<archivo-del-entorno>.
#
# El archivo de configuración del entorno debe proporcionar, como mínimo:
#   bucket         = nombre del bucket de estado existente
#   key            = ruta del estado, por ejemplo orders/dev/terraform.tfstate
#   region         = región del bucket de estado
#   dynamodb_table = tabla de bloqueo para impedir escrituras concurrentes
#
# Opcionalmente puede indicar kms_key_id para cifrar el estado con una clave
# KMS administrada. Las credenciales no se declaran aquí: se resuelven mediante
# la cadena estándar del proveedor AWS, un rol de ejecución o federación OIDC.
# El bucket debe tener versionado, cifrado y bloqueo de acceso público; esos
# recursos de bootstrap se administran fuera de este estado para evitar una
# dependencia circular durante la inicialización.

terraform {
  backend "s3" {
    encrypt = true
  }
}

// === ARCHIVO: infra/outputs.tf ===
# Salidas canónicas para la configuración del API y para las comprobaciones
# del plan. Se reexportan los tres valores del módulo sin reconstruirlos.

output "orders_table_name" {
  description = "Nombre físico de la tabla de órdenes que debe recibir el API."
  value       = module.orders.table_name
}

output "orders_table_arn" {
  description = "ARN de la tabla para construir permisos IAM de mínimo privilegio."
  value       = module.orders.table_arn
}

output "orders_table_id" {
  description = "Identificador de la tabla útil para verificaciones del despliegue."
  value       = module.orders.table_id
}

# Alias cortos que conservan los nombres de las salidas del módulo. Permiten
# que los consumidores del entorno raíz utilicen una interfaz directa y que
# las pruebas comprueben los mismos valores sin conocer detalles internos.

output "table_name" {
  description = "Alias del nombre físico de la tabla de órdenes."
  value       = module.orders.table_name
}

output "table_arn" {
  description = "Alias del ARN completo de la tabla de órdenes."
  value       = module.orders.table_arn
}

output "table_id" {
  description = "Alias del identificador interno de la tabla de órdenes."
  value       = module.orders.table_id
}

output "orders_api_configuration" {
  description = "Valores no sensibles que pueden inyectarse como variables de entorno del API después del aprovisionamiento."
  value = {
    ORDERS_TABLE_NAME = module.orders.table_name
    ORDERS_TABLE_ARN  = module.orders.table_arn
  }
}

// === ARCHIVO: infra/tests/orders_table.tftest.hcl ===
# Pruebas de contrato de la tabla de órdenes (módulo modules/orders).
# Ejecutar con: terraform test
# El proveedor AWS se simula con mock_provider: no se crean recursos reales,
# no se requieren credenciales y las aserciones se evalúan contra el plan.

mock_provider "aws" {
  mock_resource "aws_dynamodb_table" {
    defaults = {
      arn = "arn:aws:dynamodb:us-east-1:123456789012:table/orders-test"
      id  = "orders-test"
    }
  }
}

# Valores compartidos por los run blocks; cada run puede sobreescribirlos.
variables {
  table_name  = "orders-test"
  environment = "test"
  tags = {
    Project = "orders-challenge"
    Owner   = "platform"
  }
}

run "orders_table_contract" {
  command = plan

  # El módulo se evalúa directamente como raíz del run para referenciar
  # aws_dynamodb_table.orders sin depender del nombre del module call en main.tf.
  module {
    source = "../modules/orders"
  }

  assert {
    condition     = aws_dynamodb_table.orders.hash_key == "orderId"
    error_message = "La clave de partición de la tabla de órdenes debe ser orderId."
  }

  assert {
    condition     = aws_dynamodb_table.orders.name == var.table_name
    error_message = "El nombre físico de la tabla debe respetar la variable table_name del módulo."
  }

  assert {
    condition     = aws_dynamodb_table.orders.billing_mode == "PAY_PER_REQUEST"
    error_message = "La tabla debe usar facturación bajo demanda (PAY_PER_REQUEST) para no aprovisionar capacidad manualmente."
  }

  assert {
    condition     = length(aws_dynamodb_table.orders.server_side_encryption) == 1 && one(aws_dynamodb_table.orders.server_side_encryption).enabled
    error_message = "La tabla debe declarar server_side_encryption con enabled = true."
  }

  assert {
    condition     = length(aws_dynamodb_table.orders.point_in_time_recovery) == 1 && one(aws_dynamodb_table.orders.point_in_time_recovery).enabled
    error_message = "La tabla debe declarar point_in_time_recovery con enabled = true."
  }
}

run "rechaza_nombres_de_tabla_invalidos" {
  command = plan

  module {
    source = "../modules/orders"
  }

  variables {
    # Dos caracteres: viola la validación de longitud mínima de table_name.
    table_name = "no"
  }

  expect_failures = [var.table_name]
}

// === ARCHIVO: docker-compose.yml ===
# Infraestructura local del reto. SOLO desarrollo: credenciales de ejemplo (local-dev-only), puertos en loopback.
# Levantar: docker compose up -d --wait
name: infra-local
services:
  dynamodb-local:
    image: "amazon/dynamodb-local:2.5.2"
    command: ["-jar","DynamoDBLocal.jar","-sharedDb","-inMemory"]
    ports:
      - "127.0.0.1:8000:8000"
    healthcheck:
      test: ["CMD-SHELL","bash -c ':> /dev/tcp/127.0.0.1/8000' || exit 1"]
      interval: 10s
      timeout: 5s
      retries: 10
      start_period: 5s


// === ARCHIVO: infra-local/README.md ===
# Infraestructura local

Servicios de soporte para el reto, definidos en `docker-compose.yml` (raiz del repo).

```bash
docker compose up -d --wait
```

| Servicio | Imagen | Puertos (host) |
|---|---|---|
| DynamoDB Local | `amazon/dynamodb-local:2.5.2` | 8000 |

Credenciales: solo de desarrollo local (`local-dev-only`, `local`). No son secretos ni deben reutilizarse.
Los scripts de `infra-local/` (tablas, topics) se ejecutan con el compose en estado healthy.


// === ARCHIVO: infra-local/dynamodb/create-tables.sh ===
#!/usr/bin/env bash
# Crea las tablas en DynamoDB Local (idempotente). Credenciales dummy: DynamoDB Local no valida firmas.
set -euo pipefail

export AWS_ACCESS_KEY_ID=local
export AWS_SECRET_ACCESS_KEY=local
export AWS_REGION=us-east-1
ENDPOINT="${DYNAMODB_ENDPOINT:-http://localhost:8000}"

create_table() {
  local name="$1" pk="$2" sk="${3:-}"
  if aws dynamodb describe-table --table-name "$name" --endpoint-url "$ENDPOINT" >/dev/null 2>&1; then
    echo "Tabla $name ya existe"
    return
  fi
  local attrs="AttributeName=$pk,AttributeType=S"
  local keys="AttributeName=$pk,KeyType=HASH"
  if [ -n "$sk" ]; then
    attrs="$attrs AttributeName=$sk,AttributeType=S"
    keys="$keys AttributeName=$sk,KeyType=RANGE"
  fi
  # shellcheck disable=SC2086
  aws dynamodb create-table --table-name "$name" --attribute-definitions $attrs --key-schema $keys \
    --billing-mode PAY_PER_REQUEST --endpoint-url "$ENDPOINT" >/dev/null
  echo "Tabla $name creada"
}

create_table "app-items" "id"

```
