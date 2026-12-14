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