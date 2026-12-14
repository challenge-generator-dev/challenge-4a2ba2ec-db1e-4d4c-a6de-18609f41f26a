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