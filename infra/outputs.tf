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