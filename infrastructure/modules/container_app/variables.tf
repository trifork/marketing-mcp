variable "name" {
  description = "Name of the container app resource."
  type        = string
}

variable "resource_group_name" {
  description = "Resource group where the container app is created."
  type        = string
}

variable "container_app_environment_id" {
  description = "ID of the target Container Apps environment."
  type        = string
}

variable "tags" {
  description = "Tags applied to the container app."
  type        = map(string)
  default     = {}
}

variable "revision_mode" {
  description = "Revision mode for the container app."
  type        = string
  default     = "Single"
}

variable "identity" {
  description = "Optional user-assigned identity ID. If null, the container app uses a system-assigned identity."
  type        = string
  default     = null
}

variable "container" {
  description = "Primary container configuration."
  type = object({
    name    = string
    image   = string
    cpu     = number
    memory  = string
    command = optional(list(string))
    args    = optional(list(string))
    volume_mounts = optional(list(object({
      name     = string
      path     = string
      sub_path = optional(string)
    })))
  })
}

variable "sidecars" {
  description = "Optional sidecar containers. Sidecars get their own env vars and secrets; they do not inherit the main container configuration."
  type = list(object({
    name    = string
    image   = string
    cpu     = number
    memory  = string
    command = optional(list(string))
    args    = optional(list(string))
    volume_mounts = optional(list(object({
      name     = string
      path     = string
      sub_path = optional(string)
    })))
    environment_variables = optional(map(string))
    secrets_from_keyvault = optional(map(string))
  }))
  default = []

  validation {
    condition     = length(var.sidecars) == length(distinct([for sidecar in var.sidecars : sidecar.name]))
    error_message = "Sidecar container names must be unique."
  }

  validation {
    condition     = !contains([for sidecar in var.sidecars : sidecar.name], var.container.name)
    error_message = "Sidecar container names must not match the main container name."
  }
}

variable "environment_variables" {
  description = "Map of plain environment variables (non-secret)."
  type        = map(string)
  default     = {}
}

variable "secrets_from_keyvault" {
  description = "Map of environment variable names to Key Vault secret versionless IDs."
  type        = map(string)
  default     = {}
}

variable "platform_secrets_from_keyvault" {
  description = "Map of Container App secret names to Key Vault secret versionless IDs, for platform features such as Easy Auth. Not exposed to the containers as env vars."
  type        = map(string)
  default     = {}
}

variable "readiness_probe" {
  description = "Optional HTTP readiness probe on the main container. Null disables it."
  type = object({
    path                    = string
    port                    = number
    interval_seconds        = optional(number)
    failure_count_threshold = optional(number)
  })
  default = null
}

variable "volumes" {
  description = "Optional volume definitions mounted into the container app template."
  type = list(object({
    name          = string
    storage_type  = optional(string)
    storage_name  = optional(string)
    mount_options = optional(string)
  }))
  default = []
}

variable "ingress" {
  description = "Ingress settings. Null disables ingress."
  type = object({
    external_enabled = bool
    target_port      = number
    transport        = optional(string)
    allow_insecure   = optional(bool)
  })
  default = null
}

variable "registry" {
  description = "Container registry for pulling images. Requires username + a PAT token stored in Key Vault. Null for public images."
  type = object({
    server                      = string
    username                    = string
    password_keyvault_secret_id = string
  })
  default = null
}

variable "min_replicas" {
  description = "Minimum number of replicas."
  type        = number
  default     = 1
}

variable "max_replicas" {
  description = "Maximum number of replicas."
  type        = number
  default     = 1
}

variable "http_scale_rule" {
  description = "Optional HTTP scale rule. Null disables HTTP-based scaling."
  type = object({
    name                = string
    concurrent_requests = number
  })
  default = {
    name                = "http-scaling"
    concurrent_requests = 50
  }
}

variable "workload_profile_name" {
  description = "The workload profile to use. Null uses default Consumption."
  type        = string
  default     = null
}
