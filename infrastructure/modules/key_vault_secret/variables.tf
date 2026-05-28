variable "key_vault_id" {
  description = "ID of the Key Vault to store the secret in."
  type        = string
}

variable "secret_name" {
  description = "Name of the Key Vault secret."
  type        = string
}

variable "secret_value" {
  description = "Value of the secret. Ignored if is_random_password is true."
  type        = string
  default     = "<changeme>"
  sensitive   = true
}

variable "is_random_password" {
  description = "Generate a random 32-character password instead of using secret_value."
  type        = bool
  default     = false
}
