# Pruebas de contrato de la tabla de órdenes (módulo modules/orders).
# Ejecutar con: terraform test
# El proveedor AWS se simula con mock_provider: no se crean recursos reales,
# no se requieren credenciales y las aserciones se evalúan contra el plan.

mock_provider "aws" {
  mock_resource "aws_dynamodb_table" {
    defaults = {
      arn = "arn:aws:dynamodb:us-east-1:123456789012:table/orders-test"
      id  = "orders-test"
    }
  }
}

# Valores compartidos por los run blocks; cada run puede sobreescribirlos.
variables {
  table_name  = "orders-test"
  environment = "test"
  tags = {
    Project = "orders-challenge"
    Owner   = "platform"
  }
}

run "orders_table_contract" {
  command = plan

  # El módulo se evalúa directamente como raíz del run para referenciar
  # aws_dynamodb_table.orders sin depender del nombre del module call en main.tf.
  module {
    source = "../modules/orders"
  }

  assert {
    condition     = aws_dynamodb_table.orders.hash_key == "orderId"
    error_message = "La clave de partición de la tabla de órdenes debe ser orderId."
  }

  assert {
    condition     = aws_dynamodb_table.orders.name == var.table_name
    error_message = "El nombre físico de la tabla debe respetar la variable table_name del módulo."
  }

  assert {
    condition     = aws_dynamodb_table.orders.billing_mode == "PAY_PER_REQUEST"
    error_message = "La tabla debe usar facturación bajo demanda (PAY_PER_REQUEST) para no aprovisionar capacidad manualmente."
  }

  assert {
    condition     = length(aws_dynamodb_table.orders.server_side_encryption) == 1 && one(aws_dynamodb_table.orders.server_side_encryption).enabled
    error_message = "La tabla debe declarar server_side_encryption con enabled = true."
  }

  assert {
    condition     = length(aws_dynamodb_table.orders.point_in_time_recovery) == 1 && one(aws_dynamodb_table.orders.point_in_time_recovery).enabled
    error_message = "La tabla debe declarar point_in_time_recovery con enabled = true."
  }
}

run "rechaza_nombres_de_tabla_invalidos" {
  command = plan

  module {
    source = "../modules/orders"
  }

  variables {
    # Dos caracteres: viola la validación de longitud mínima de table_name.
    table_name = "no"
  }

  expect_failures = [var.table_name]
}