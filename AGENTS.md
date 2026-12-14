# AGENTS.md

Instrucciones para el agente de IA que abra este repositorio (Claude Code, Cursor, Codex, Copilot, Gemini). Se cargan solas: no hay que pegar nada en ningun chat.

## Que es este repositorio

Es el codigo base de un reto de aprendizaje de Pragma: **Implementación de operaciones CRUD de ordenes en DynamoDB**.

| | |
|---|---|
| Tema | Persistir ordenes en DynamoDB desde la interfaz |
| Nivel | advanced-l2 |
| Chapter | Frontend |
| Especialidad | Node |
| Stack | TypeScript 5.7 / NestJS 11 |
| Patron arquitectonico | hexagonal/clean: casos de uso y modelos en el núcleo, puertos para persistencia y servicios transversales, adaptadores HTTP y DynamoDB en infraestructura, y composición de dependencias mediante módulos NestJS |
| Tiempo estimado | 10 horas |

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

## Receta del stack

Esqueleto obligatorio:

- `package.json y tsconfig.json en la raiz`
- `src/main.ts como bootstrap`
- `modulo raiz de Nest`
- `src/domain con entidades y puertos`
- `src/application con casos de uso`
- `src/infrastructure con repositorios y controller`

Trampas conocidas:

- No inventes versiones de npm. Usa rango con caret (`^5.7.2`) sobre una version que exista, o deja que el paquete la resuelva. Una version inexistente (ej. `@types/react-router-dom@6.19.0`) hace fallar `npm install` con ETARGET y el proyecto no instala.
- Los paquetes `@types/*` solo hacen falta para librerias que no traen sus propios tipos. React Router, NestJS y Prisma ya los traen: agregar `@types/` de esos rompe o sobra.
- El `tsconfig.json` es obligatorio: sin el, `tsc` no sabe que compilar.

Dependencias:

- @aws-sdk/client-dynamodb 3.1189.0
- @aws-sdk/lib-dynamodb 3.1189.0
- @nestjs/common 10.4.22
- @nestjs/core 10.4.22
- @nestjs/platform-express 10.4.22
- @types/supertest 7.2.1
- class-transformer 0.5.1
- class-validator 0.15.1
- reflect-metadata 0.2.2
- rxjs 7.8.2
- @types/express 4.17.25
- @types/node 22.20.5
- typescript 5.7.3
- jest 29.7.0
- ts-jest 29.2.5
- @types/jest 29.5.14

## Tu tarea

Dejar este proyecto en estado **verificable**: que el comando de verificacion corra sin errores. Escribi los archivos en disco, en este repositorio. No generes ZIPs ni archivos adjuntos.

En orden:

1. Segui el orden de arranque del mapa de componentes (infraestructura local primero) y corre `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders init -backend=false && terraform validate && terraform -chdir=modules/orders validate) && docker compose config -q` desde la raiz: mira que falla.
2. Completa lo que falte de la lista de abajo: manifiesto de dependencias, punto de entrada, capa de interfaz y las capas del patron declarado.
3. Arregla SOLO los errores que impiden compilar o arrancar.
4. Volve a correr `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders init -backend=false && terraform validate && terraform -chdir=modules/orders validate) && docker compose config -q` hasta que pase.
5. Pará ahí.

## Regla dura: las fases son trabajo del humano

**PROHIBIDO implementar los entregables de las fases.** El valor del reto esta en que la persona los resuelva. Tu trabajo es que tenga un proyecto que arranca; el hueco pedagogico se queda como esta.

No resuelvas nada de esto:

- **Fase 1 — Configuración inicial y creación de órdenes**: Entorno de desarrollo configurado y funcionalidad para crear órdenes en DynamoDB.
- **Fase 2 — Lectura y actualización de órdenes**: Funcionalidad para leer y actualizar órdenes en DynamoDB.
- **Fase 3 — Eliminación de órdenes y versionado de infraestructura**: Funcionalidad para eliminar órdenes en DynamoDB y versionado de la infraestructura utilizando Terraform.
- **Fase 4 — Pruebas y optimización**: Suite de regresión unitaria y de integración para f1-f3, optimización OrderReadCache integrada mediante puertos y documentación de mediciones, decisiones y trade-offs.

Distincion operativa:

- **Arreglar** (si): import faltante, tipo que no existe, dependencia sin declarar, error de sintaxis, archivo referenciado que no existe.
- **No tocar** (no): logica de negocio incompleta, validaciones ausentes, secretos hardcodeados, APIs deprecadas que funcionan, concurrencia insegura, patrones mejorables. Eso es lo que la persona tiene que encontrar.

## Superficie de practica (NO completes)

Estos archivos SON el ejercicio de la persona. No los implementes; deja stubs. No toques la logica que el reto pide completar.

- [ ] `api/src/application/orders/create-order.service.ts` — La pieza p1 (Validación de invariantes y orquestación de un caso de uso, fase f1) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `api/src/infrastructure/dynamodb/dynamo-order-creation.adapter.ts` — La pieza p2 (Persistencia condicional y traducción de errores de DynamoDB, fase f1) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `api/src/application/orders/order-query.service.ts` — La pieza p4 (Consulta por identidad y tratamiento explícito de ausencia, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `api/src/application/orders/order-update.service.ts` — La pieza p5 (Transiciones de estado y control optimista de concurrencia, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `api/src/infrastructure/dynamodb/dynamo-order-read-update.adapter.ts` — La pieza p6 (Lectura y escritura condicional con mapeo de persistencia, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `api/src/application/orders/order-deletion.service.ts` — La pieza p8 (Reglas de eliminación segura y orquestación de borrado, fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `api/src/infrastructure/dynamodb/dynamo-order-list.adapter.ts` — absorbida: fuga de la pieza p1
- [ ] `api/src/domain/orders/errors/order-not-found.error.ts` — absorbida: fuga de la pieza p2
- [ ] `api/src/infrastructure/dynamodb/dynamo-order-deletion.adapter.ts` — absorbida: fuga de la pieza p2
- [ ] `api/src/application/orders/order-read-cache.ts` — absorbida: fuga de la pieza p4
- [ ] `api/src/infrastructure/cache/in-memory-cache.adapter.ts` — absorbida: fuga de la pieza p4
- [ ] `client/src/features/orders/components/OrderCreateForm.tsx` — La pieza p3 (Formulario React controlado y manejo de estados asíncronos, fase f1) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `client/src/features/orders/components/OrderEditForm.tsx` — La pieza p7 (Edición React con carga previa y resolución de conflictos, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `client/src/features/orders/components/OrderDeleteAction.tsx` — La pieza p11 (Acción destructiva React con confirmación y estados de error, fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `client/src/features/orders/pages/OrdersPage.tsx` — absorbida: fuga de la pieza p3

## Mapa de fases

La **Fase 0** es clonar el repositorio, instalar dependencias y correr las pruebas de aceptacion: todas fallan porque la logica de cada pieza esta pendiente.

| Fase | Pieza (skill) | Archivo:simbolo | Criterios | Prueba | Comando |
|------|---------------|-----------------|-----------|--------|---------|
| f1 — Configuración inicial y creación de órdenes | Validación de invariantes y orquestación de un caso de uso | `api/src/application/orders/create-order.service.ts:CreateOrderService` | Con configuración local externalizada y sin credenciales versionadas, el formulario React crea una orden y muestra su identificador únicamente después de que el adaptador confirma la escritura condicional en DynamoDB.; Las entradas sin cliente o sin ítems válidos se rechazan antes de invocar el puerto de persistencia.; Los duplicados y los fallos del cliente DynamoDB se traducen en errores distinguibles y nunca se presentan como órdenes creadas. | `api/src/acceptance/f1.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f1.test.ts` |
| f1 — Configuración inicial y creación de órdenes | Persistencia condicional y traducción de errores de DynamoDB | `api/src/infrastructure/dynamodb/dynamo-order-creation.adapter.ts:DynamoOrderCreationAdapter` | Con configuración local externalizada y sin credenciales versionadas, el formulario React crea una orden y muestra su identificador únicamente después de que el adaptador confirma la escritura condicional en DynamoDB.; Las entradas sin cliente o sin ítems válidos se rechazan antes de invocar el puerto de persistencia.; Los duplicados y los fallos del cliente DynamoDB se traducen en errores distinguibles y nunca se presentan como órdenes creadas. | `api/src/acceptance/f1.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f1.test.ts` |
| f1 — Configuración inicial y creación de órdenes | Formulario React controlado y manejo de estados asíncronos | `client/src/features/orders/components/OrderCreateForm.tsx:OrderCreateForm` | Con configuración local externalizada y sin credenciales versionadas, el formulario React crea una orden y muestra su identificador únicamente después de que el adaptador confirma la escritura condicional en DynamoDB.; Las entradas sin cliente o sin ítems válidos se rechazan antes de invocar el puerto de persistencia.; Los duplicados y los fallos del cliente DynamoDB se traducen en errores distinguibles y nunca se presentan como órdenes creadas. | — | — |
| f2 — Lectura y actualización de órdenes | Consulta por identidad y tratamiento explícito de ausencia | `api/src/application/orders/order-query.service.ts:OrderQueryService` | La interfaz consulta una orden por orderId y muestra sus datos o un estado explícito de orden no encontrada.; Una actualización válida comprueba la versión esperada, incrementa la versión y refleja el nuevo estado en la interfaz.; Las transiciones inválidas, las versiones obsoletas y los fallos de persistencia no sobrescriben la orden y producen errores observables. | `api/src/acceptance/f2.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f2.test.ts` |
| f2 — Lectura y actualización de órdenes | Transiciones de estado y control optimista de concurrencia | `api/src/application/orders/order-update.service.ts:OrderUpdateService` | La interfaz consulta una orden por orderId y muestra sus datos o un estado explícito de orden no encontrada.; Una actualización válida comprueba la versión esperada, incrementa la versión y refleja el nuevo estado en la interfaz.; Las transiciones inválidas, las versiones obsoletas y los fallos de persistencia no sobrescriben la orden y producen errores observables. | `api/src/acceptance/f2.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f2.test.ts` |
| f2 — Lectura y actualización de órdenes | Lectura y escritura condicional con mapeo de persistencia | `api/src/infrastructure/dynamodb/dynamo-order-read-update.adapter.ts:DynamoOrderReadUpdateAdapter` | La interfaz consulta una orden por orderId y muestra sus datos o un estado explícito de orden no encontrada.; Una actualización válida comprueba la versión esperada, incrementa la versión y refleja el nuevo estado en la interfaz.; Las transiciones inválidas, las versiones obsoletas y los fallos de persistencia no sobrescriben la orden y producen errores observables. | `api/src/acceptance/f2.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f2.test.ts` |
| f2 — Lectura y actualización de órdenes | Edición React con carga previa y resolución de conflictos | `client/src/features/orders/components/OrderEditForm.tsx:OrderEditForm` | La interfaz consulta una orden por orderId y muestra sus datos o un estado explícito de orden no encontrada.; Una actualización válida comprueba la versión esperada, incrementa la versión y refleja el nuevo estado en la interfaz.; Las transiciones inválidas, las versiones obsoletas y los fallos de persistencia no sobrescriben la orden y producen errores observables. | — | — |
| f3 — Eliminación de órdenes y versionado de infraestructura | Reglas de eliminación segura y orquestación de borrado | `api/src/application/orders/order-deletion.service.ts:OrderDeletionService` | La interfaz elimina únicamente órdenes en estados permitidos, solicita confirmación y retira la orden solo después de la confirmación del adaptador.; La eliminación es condicional y atómica: la inexistencia, los cambios concurrentes y los fallos de DynamoDB no producen falsos éxitos.; La definición Terraform de aws_dynamodb_table.orders utiliza orderId como clave, habilita cifrado y recuperación a un punto en el tiempo, y se verifica sin aplicar cambios reales en AWS. | `api/src/acceptance/f3.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f3.test.ts` |
| f3 — Eliminación de órdenes y versionado de infraestructura | Borrado atómico condicional y mapeo de conflictos | — | La interfaz elimina únicamente órdenes en estados permitidos, solicita confirmación y retira la orden solo después de la confirmación del adaptador.; La eliminación es condicional y atómica: la inexistencia, los cambios concurrentes y los fallos de DynamoDB no producen falsos éxitos.; La definición Terraform de aws_dynamodb_table.orders utiliza orderId como clave, habilita cifrado y recuperación a un punto en el tiempo, y se verifica sin aplicar cambios reales en AWS. | `api/src/acceptance/f3.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f3.test.ts` |
| f3 — Eliminación de órdenes y versionado de infraestructura | Infraestructura como código verificable para la persistencia de órdenes | — | La interfaz elimina únicamente órdenes en estados permitidos, solicita confirmación y retira la orden solo después de la confirmación del adaptador.; La eliminación es condicional y atómica: la inexistencia, los cambios concurrentes y los fallos de DynamoDB no producen falsos éxitos.; La definición Terraform de aws_dynamodb_table.orders utiliza orderId como clave, habilita cifrado y recuperación a un punto en el tiempo, y se verifica sin aplicar cambios reales en AWS. | `api/src/acceptance/f3.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f3.test.ts` |
| f3 — Eliminación de órdenes y versionado de infraestructura | Acción destructiva React con confirmación y estados de error | `client/src/features/orders/components/OrderDeleteAction.tsx:OrderDeleteAction` | La interfaz elimina únicamente órdenes en estados permitidos, solicita confirmación y retira la orden solo después de la confirmación del adaptador.; La eliminación es condicional y atómica: la inexistencia, los cambios concurrentes y los fallos de DynamoDB no producen falsos éxitos.; La definición Terraform de aws_dynamodb_table.orders utiliza orderId como clave, habilita cifrado y recuperación a un punto en el tiempo, y se verifica sin aplicar cambios reales en AWS. | — | — |
| f4 — Pruebas y optimización | Optimización medible con caché TTL, invalidación y tolerancia a fallos | — | Las pruebas de regresión de f1, f2 y f3 pasan completas, incluidos validación, duplicados, lecturas ausentes, conflictos de versión, borrados concurrentes y fallos del cliente DynamoDB.; OrderReadCache reduce las llamadas a OrderReadPort dentro del TTL y renueva la entrada al expirar, sin cambiar la firma pública del puerto.; Los fallos de CachePort y las ausencias de órdenes no se almacenan ni se convierten en respuestas exitosas; una caché defectuosa permite continuar la lectura desde la fuente.; La entrega documenta mediciones antes y después, TTL, invalidación tras escrituras, consistencia y trade-offs de memoria; una regresión o la ausencia de mejora bloquea la adopción de la caché. | — | — |

## Pruebas de aceptacion y ubicacion de la logica

Las pruebas de aceptacion (columna "Prueba" de la tabla) son de **solo lectura**: definen que significa "listo". No las edites, no las borres y no les agregues `skip`; lo que se resuelve es el codigo de cada pieza.

La logica de cada pieza va en su archivo; no la muevas a otro.

## Lo que falta y tenes que completar

Referencias no verificadas para: .hcl. El analisis estatico no cubre esos lenguajes: que no se haya listado nada NO garantiza que no haya referencias colgando. Corre el comando de verificacion para encontrarlas.

### 1. Referencias colgando (2)

Salieron de un analisis estatico del codigo que SI esta en el repo. Cada una rompe la compilacion:

- [ ] `api/src/acceptance/f2.test.ts` — `OrderUpdateService.get`
      Se invoca `get` sobre `OrderUpdateService`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `api/src/application/orders/order-read-cache.ts` — `Order.trim`
      Se invoca `trim` sobre `Order`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.

### Presentes (87)

- `api/package.json`
- `api/tsconfig.json`
- `api/src/domain/orders/order.model.ts`
- `api/src/domain/orders/create-order-input.model.ts`
- `api/src/domain/orders/update-order-input.model.ts`
- `api/src/domain/orders/errors/order-validation.error.ts`
- `api/src/domain/orders/errors/order-persistence.error.ts`
- `api/src/domain/orders/errors/order-already-exists.error.ts`
- `api/src/application/orders/create-order.service.ts`
- `api/src/infrastructure/dynamodb/dynamo-order-creation.adapter.ts`
- `api/src/application/orders/order-query.service.ts`
- `api/src/application/orders/order-update.service.ts`
- `api/src/infrastructure/dynamodb/dynamo-order-read-update.adapter.ts`
- `api/src/application/orders/order-deletion.service.ts`
- `api/src/acceptance/f1.test.ts`
- `api/src/acceptance/f2.test.ts`
- `api/src/acceptance/f3.test.ts`
- `api/src/domain/orders/errors/order-not-found.error.ts`
- `api/src/domain/orders/errors/invalid-order-transition.error.ts`
- `api/src/domain/orders/errors/order-version-conflict.error.ts`
- `api/src/domain/orders/errors/order-not-deletable.error.ts`
- `api/src/domain/orders/errors/order-deletion-conflict.error.ts`
- `api/src/application/ports/order-creation.port.ts`
- `api/src/application/ports/order-read.port.ts`
- `api/src/application/ports/order-update.port.ts`
- `api/src/application/ports/order-deletion.port.ts`
- `api/src/application/ports/order-list.port.ts`
- `api/src/application/ports/id-generator.port.ts`
- `api/src/application/ports/clock.port.ts`
- `api/src/application/ports/cache.port.ts`
- `api/src/application/orders/order-read-cache.ts`
- `api/src/application/orders/order-list.service.ts`
- `api/src/shared/system-clock.ts`
- `api/src/infrastructure/cache/in-memory-cache.adapter.ts`
- `api/src/app/app.config.ts`
- `api/src/infrastructure/dynamodb/dynamodb-document-client.provider.ts`
- `api/src/infrastructure/dynamodb/order-item.mapper.ts`
- `api/src/infrastructure/dynamodb/dynamo-order-deletion.adapter.ts`
- `api/src/infrastructure/dynamodb/dynamo-order-list.adapter.ts`
- `api/src/infrastructure/http/create-order.request.ts`
- `api/src/infrastructure/http/update-order.request.ts`
- `api/src/infrastructure/http/order.response.ts`
- `api/src/infrastructure/http/order-http.mapper.ts`
- `api/src/infrastructure/http/order-exception.filter.ts`
- `api/src/infrastructure/http/orders.controller.ts`
- `api/src/app/app.module.ts`
- `api/src/main.ts`
- `api/src/shared/uuid-id-generator.ts`
- `client/src/main.tsx`
- `client/package.json`
- `client/tsconfig.json`
- `client/vite.config.ts`
- `client/index.html`
- `client/src/vite-env.d.ts`
- `client/src/features/orders/model/order.ts`
- `client/src/features/orders/model/create-order-input.ts`
- `client/src/features/orders/model/update-order-input.ts`
- `client/src/features/orders/ports/order-creator-gateway.ts`
- `client/src/features/orders/ports/order-reader-gateway.ts`
- `client/src/features/orders/ports/order-updater-gateway.ts`
- `client/src/features/orders/components/OrderCreateForm.tsx`
- `client/src/features/orders/components/OrderEditForm.tsx`
- `client/src/features/orders/components/OrderDeleteAction.tsx`
- `client/src/features/orders/ports/order-deleter-gateway.ts`
- `client/src/features/orders/ports/order-lister-gateway.ts`
- `client/src/shared/http/http-client.ts`
- `client/src/features/orders/adapters/http-order-gateway.ts`
- `client/src/features/orders/components/OrderList.tsx`
- `client/src/features/orders/pages/OrdersPage.tsx`
- `client/src/app/config.ts`
- `client/src/app/App.tsx`
- `infra/versions.tf`
- `infra/providers.tf`
- `infra/modules/orders/variables.tf`
- `infra/modules/orders/dynamodb.tf`
- `infra/modules/orders/outputs.tf`
- `infra/variables.tf`
- `infra/README.md`
- `infra/environments/dev/backend.hcl`
- `infra/environments/dev/terraform.tfvars`
- `infra/main.tf`
- `infra/backend.tf`
- `infra/outputs.tf`
- `infra/tests/orders_table.tftest.hcl`
- `docker-compose.yml`
- `infra-local/README.md`
- `infra-local/dynamodb/create-tables.sh`

### Capas del patron declarado

Son las capas que la propuesta arquitectonica plantea, marcadas segun existan hoy en el repo. Orientan donde poner el codigo nuevo; no son una condicion para compilar.

- `api` (presente)
- `api/src/app` (presente)
- `api/src/domain/orders` (presente)
- `api/src/domain/orders/errors` (presente)
- `api/src/application/orders` (presente)
- `api/src/application/ports` (presente)
- `api/src/infrastructure/dynamodb` (presente)
- `api/src/infrastructure/cache` (presente)
- `api/src/infrastructure/http` (presente)
- `api/src/shared` (presente)
- `client` (presente)
- `client/src/app` (presente)
- `client/src/features/orders/model` (presente)
- `client/src/features/orders/ports` (presente)
- `client/src/features/orders/adapters` (presente)
- `client/src/features/orders/components` (presente)
- `client/src/features/orders/pages` (presente)
- `client/src/shared/http` (presente)
- `client/src/styles` (ausente)
- `client/src/test` (ausente)
- `infra` (presente)
- `infra/modules/orders` (presente)
- `infra/environments/dev` (presente)
- `infra/tests` (presente)

## Verificacion

```bash
(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders init -backend=false && terraform validate && terraform -chdir=modules/orders validate) && docker compose config -q
```

El comando tiene que pasar SIN implementar los archivos de la superficie de practica: solo andamiaje.

Ese comando pasando es la definicion de "terminado" para vos.

## Convenciones que tenes que respetar

- Un solo ecosistema: no declares librerias de otro lenguaje ni mezcles gestores de paquetes.
- Toda libreria que uses tiene que estar declarada en el manifiesto de dependencias.
- Todo import declarado tiene que usarse; todo tipo usado tiene que existir o venir de una dependencia declarada.
- Cada componente vive en su carpeta: instala y compila dentro de ella, y no muevas archivos entre componentes.
- Respeta los contratos entre componentes (endpoints, topics) tal como estan declarados en el mapa de componentes.
- El patron es **hexagonal/clean: casos de uso y modelos en el núcleo, puertos para persistencia y servicios transversales, adaptadores HTTP y DynamoDB en infraestructura, y composición de dependencias mediante módulos NestJS**: los contratos (interfaces, puertos) los define la capa interna y los implementa la externa, nunca al revés.
- Los archivos que crees llevan implementacion real, no stubs: sin `TODO`, sin cuerpos vacios, sin `// getters y setters`.

## Contexto del candidato

Sirve para calibrar el nivel del codigo, no para resolver las fases.

- Perfil: Chapter Frontend, Especialidad Desarrollador, Tecnología React, Advanced L2
- Brecha que el reto ataca: CRUD de ordenes en DynamoDB desde la interfaz (corrida e2e c1-3)
- Mision: Gestionar ordenes

---

*Generado por Challenge Generator — Pragma. `README.md` tiene el enunciado completo del reto para la persona. `PROMPT_MEJORA.md` es la variante para pegar en un chat, si se prefiere ese flujo.*
