# Entradas de la composición raíz. Los valores concretos del entorno se
# suministran con -var-file; los secretos y las credenciales quedan fuera.

variable "region" {
  description = "Región AWS objetivo de la composición. Debe coincidir con la región del proveedor y con la configuración del backend remoto."
  type        = string
  default     = "us-east-1"
  nullable    = false

  validation {
    condition     = can(regex("^[a-z]{2}(-[a-z0-9]+)+-[0-9]+$", var.region))
    error_message = "La región debe tener un identificador AWS válido, por ejemplo us-east-1."
  }
}

variable "table_name" {
  description = "Nombre físico de la tabla DynamoDB de órdenes para el entorno seleccionado. Debe ser único en la cuenta y región de destino."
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
  description = "Nombre lógico del entorno, como dev, test o prod. Se utiliza en las etiquetas y debe coincidir con el archivo de variables seleccionado."
  type        = string
  nullable    = false

  validation {
    condition     = length(trimspace(var.environment)) >= 2 && length(trimspace(var.environment)) <= 32
    error_message = "El entorno debe tener entre 2 y 32 caracteres."
  }

  validation {
    condition     = can(regex("^[a-z0-9][a-z0-9-]*[a-z0-9]$", var.environment))
    error_message = "El entorno solo admite minúsculas, números y guiones, sin comenzar ni terminar en guion."
  }
}

variable "tags" {
  description = "Etiquetas adicionales de clasificación, como proyecto, propietario o centro de costos. No deben contener credenciales ni datos sensibles."
  type        = map(string)
  default     = {}
  nullable    = false

  validation {
    condition     = length(var.tags) <= 40
    error_message = "Se permiten como máximo 40 etiquetas adicionales para dejar capacidad a las etiquetas obligatorias del módulo."
  }

  validation {
    condition = alltrue([
      for key, value in var.tags :
      length(trimspace(key)) > 0 &&
      length(key) <= 128 &&
      length(trimspace(value)) > 0 &&
      length(value) <= 256
    ])
    error_message = "Las claves y los valores de las etiquetas no pueden estar vacíos; las claves admiten hasta 128 caracteres y los valores hasta 256."
  }
}