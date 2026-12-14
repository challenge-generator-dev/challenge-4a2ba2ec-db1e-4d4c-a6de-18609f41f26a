# Entradas del módulo de persistencia de órdenes. El nombre físico de la tabla
# lo compone la raíz por entorno para evitar colisiones entre despliegues.

variable "table_name" {
  description = "Nombre físico de la tabla DynamoDB de órdenes. Debe incluir el entorno y respetar las reglas de nombres de DynamoDB."
  type        = string
  nullable    = false

  validation {
    condition     = length(trimspace(var.table_name)) >= 3 && length(trimspace(var.table_name)) <= 255
    error_message = "El nombre de la tabla debe tener entre 3 y 255 caracteres."
  }

  validation {
    condition     = can(regex("^[A-Za-z0-9_.-]+$", var.table_name))
    error_message = "El nombre de la tabla solo puede contener letras, números, guiones, guiones bajos y puntos."
  }
}

variable "environment" {
  description = "Entorno lógico del despliegue, por ejemplo dev, test o prod. Se incorpora a las etiquetas obligatorias del recurso."
  type        = string
  nullable    = false

  validation {
    condition     = length(trimspace(var.environment)) >= 2 && length(trimspace(var.environment)) <= 32
    error_message = "El entorno debe tener entre 2 y 32 caracteres."
  }

  validation {
    condition     = can(regex("^[a-z0-9][a-z0-9-]*[a-z0-9]$", var.environment))
    error_message = "El entorno solo puede contener minúsculas, números y guiones, sin comenzar ni terminar en guion."
  }
}

variable "tags" {
  description = "Etiquetas adicionales para clasificar la tabla por proyecto, propietario o centro de costos. No deben contener secretos."
  type        = map(string)
  default     = {}
  nullable    = false

  validation {
    condition     = length(var.tags) <= 40
    error_message = "Se permiten como máximo 40 etiquetas adicionales para dejar capacidad a las etiquetas obligatorias del módulo."
  }
}