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