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