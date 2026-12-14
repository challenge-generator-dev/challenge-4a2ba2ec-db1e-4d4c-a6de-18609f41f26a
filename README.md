# Implementación de operaciones CRUD de ordenes en DynamoDB

El sistema debe permitir la gestión de órdenes a través de una interfaz de usuario construida en React, persistiendo los datos en DynamoDB. Las órdenes tienen atributos como ID, nombre del producto, cantidad y precio. El sistema debe manejar operaciones CRUD (Crear, Leer, Actualizar, Eliminar) sobre las órdenes y versionar la infraestructura utilizando Terraform.

## Informacion General

| Campo | Valor |
|-------|-------|
| **Tema** | Persistir ordenes en DynamoDB desde la interfaz |
| **Nivel** | advanced-l2 |
| **Tipo** | practical |
| **Tiempo estimado** | 10 horas |

## Fases del Reto

### Fase 0: Configuración del Proyecto

**Objetivo:** Tener el proyecto base del reto funcionando en tu máquina: clonar el repositorio, instalar las herramientas y ejecutar el comando de verificación antes de empezar a practicar.

**Tiempo estimado:** 15-30 minutos

**Instrucciones:**

- Instala las herramientas para ejecutar el proyecto: Node.js 18+ y npm · Terraform 1.5+.
- Clona el repositorio del reto (el enlace viene en la entrega del reto y en la sección "Repositorio del Proyecto" del PDF) y ábrelo en tu IDE.
- Instala las dependencias y ejecuta `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders init -backend=false && terraform validate && terraform -chdir=modules/orders validate) && docker compose config -q` en la raíz del repositorio.
- Si el comando falla, revisa el mensaje: puede deberse a bloques de práctica (`TODO(reto)`) todavía vacíos; el resto del repositorio no debería romperlo.
- Ubica los archivos de práctica: son los que contienen `TODO(reto)` (búscalos en el repositorio). Lee el README.md y el AGENTS.md antes de empezar.

**Entregable:** Ejecuta `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders init -backend=false && terraform validate && terraform -chdir=modules/orders validate) && docker compose config -q`; debe terminar sin errores. Si falla, revisa el mensaje antes de tocar código.

<details>
<summary>Pistas de conocimiento</summary>

- Los archivos con `TODO(reto)` son el ejercicio: el resto del repositorio ya está resuelto y no hace falta tocarlo.
- Si el comando de verificación falla, revisa la versión de las herramientas instaladas antes de modificar código.
- AGENTS.md describe el reto, el comando de verificación y las reglas del repositorio.

</details>

### Fase 1: Configuración inicial y creación de órdenes

**Objetivo:** Configurar el entorno de desarrollo y permitir la creación de nuevas órdenes en DynamoDB.

**Tiempo estimado:** 3 horas

**Instrucciones:**

- Configura el entorno de desarrollo utilizando Terraform para versionar la infraestructura.
- Implementa la funcionalidad para crear nuevas órdenes en DynamoDB desde la interfaz de usuario.
- Asegúrate de que la creación de órdenes se realice de manera idempotente para evitar duplicados.

**Entregable:** Entorno de desarrollo configurado y funcionalidad para crear órdenes en DynamoDB.

<details>
<summary>Pistas de conocimiento</summary>

- Considera el uso de Terraform para la gestión de la infraestructura como código.
- Piensa en cómo asegurar la idempotencia en la creación de órdenes.

</details>

### Fase 2: Lectura y actualización de órdenes

**Objetivo:** Implementar la funcionalidad para leer y actualizar órdenes existentes en DynamoDB.

**Tiempo estimado:** 3 horas

**Instrucciones:**

- Desarrolla la funcionalidad para leer órdenes existentes en DynamoDB y mostrarlas en la interfaz de usuario.
- Implementa la funcionalidad para actualizar órdenes en DynamoDB desde la interfaz de usuario.
- Asegúrate de que las actualizaciones se realicen de manera atómica para mantener la consistencia de los datos.

**Entregable:** Funcionalidad para leer y actualizar órdenes en DynamoDB.

<details>
<summary>Pistas de conocimiento</summary>

- Considera el uso de consultas eficientes para leer órdenes en DynamoDB.
- Piensa en cómo garantizar la atomicidad en las actualizaciones de órdenes.

</details>

### Fase 3: Eliminación de órdenes y versionado de infraestructura

**Objetivo:** Implementar la funcionalidad para eliminar órdenes en DynamoDB y versionar la infraestructura utilizando Terraform.

**Tiempo estimado:** 2 horas

**Instrucciones:**

- Desarrolla la funcionalidad para eliminar órdenes en DynamoDB desde la interfaz de usuario.
- Asegura que la eliminación de órdenes se realice de manera segura para evitar la pérdida de datos.
- Versiona la infraestructura utilizando Terraform para permitir la gestión y despliegue de cambios de manera eficiente.

**Entregable:** Funcionalidad para eliminar órdenes en DynamoDB y versionado de la infraestructura utilizando Terraform.

<details>
<summary>Pistas de conocimiento</summary>

- Considera el uso de transacciones para asegurar la eliminación segura de órdenes.
- Piensa en cómo versionar la infraestructura utilizando Terraform para facilitar la gestión y despliegue de cambios.

</details>

### Fase 4: Pruebas y optimización

**Objetivo:** Realizar pruebas exhaustivas y optimizar la implementación para mejorar el rendimiento y la escalabilidad.

**Tiempo estimado:** 2 horas

**Instrucciones:**

- Conserva los contratos y símbolos de f1-f3; la optimización se implementa exclusivamente en OrderReadCache como decorador de OrderReadPort, sin introducir clientes concretos en el núcleo.
- Ejecuta las pruebas de aceptación de creación, lectura, actualización y eliminación, incluidos duplicados, ausencias, conflictos de versión, borrados concurrentes y fallos de DynamoDB o de la caché.
- Mide llamadas al origen y latencia antes y después de activar la caché; la optimización solo se adopta si mejora las lecturas repetidas sin alterar los resultados ni los errores observables.
- Documenta TTL, invalidación después de escrituras, consistencia, consumo de memoria y trade-offs de escalabilidad, junto con los resultados de las pruebas unitarias y de integración.

**Entregable:** Suite de regresión unitaria y de integración para f1-f3, optimización OrderReadCache integrada mediante puertos y documentación de mediciones, decisiones y trade-offs.

<details>
<summary>Pistas de conocimiento</summary>

- Considera el uso de herramientas de prueba como Jest para realizar pruebas unitarias y de integración.
- Piensa en cómo identificar y solucionar posibles cuellos de botella en la implementación para mejorar el rendimiento y la escalabilidad del sistema.

</details>

## Dimensiones Evaluadas

- **queEs**: ¿Qué son las operaciones CRUD y cómo se aplican en el contexto de gestión de órdenes en DynamoDB?
- **paraQueSirve**: ¿Para qué sirve versionar la infraestructura utilizando Terraform en el contexto de este reto?
- **comoSeUsa**: ¿Cómo se utiliza DynamoDB para persistir órdenes desde la interfaz de usuario construida en React?
- **erroresComunes**: ¿Cuáles son los errores comunes que pueden ocurrir al implementar operaciones CRUD de órdenes en DynamoDB y cómo se pueden evitar?
- **queDecisionesImplica**: ¿Qué decisiones implica la implementación de operaciones CRUD de órdenes en DynamoDB desde la interfaz de usuario y cómo se pueden justificar?

## Criterios de Evaluacion

- Configuración inicial y creación de órdenes en DynamoDB.
- Lectura y actualización de órdenes en DynamoDB.
- Eliminación de órdenes en DynamoDB y versionado de infraestructura utilizando Terraform.
- Realización de pruebas unitarias y de integración para asegurar la correcta funcionalidad de las operaciones CRUD de órdenes.
- Identificación y solución de posibles cuellos de botella en la implementación para mejorar el rendimiento y la escalabilidad del sistema.
- Documentación de decisiones tomadas y trade-offs considerados durante el proceso de optimización.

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

## Pruebas de aceptacion

Las pruebas de aceptacion (columna "Prueba" de la tabla) son de **solo lectura**: definen que significa "listo". No las edites, no las borres y no les agregues `skip`; lo que se resuelve es el codigo de cada pieza.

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

## Verificacion

Ejecuta este comando; debe terminar sin errores. Si falla, revisa el mensaje antes de tocar codigo:

```bash
(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders init -backend=false && terraform validate && terraform -chdir=modules/orders validate) && docker compose config -q
```

---

*Reto generado automaticamente por Challenge Generator - Pragma*
