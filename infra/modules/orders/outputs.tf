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