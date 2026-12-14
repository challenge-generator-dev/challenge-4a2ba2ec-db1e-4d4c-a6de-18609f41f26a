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