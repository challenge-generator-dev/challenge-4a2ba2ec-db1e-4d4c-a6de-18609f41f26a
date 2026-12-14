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