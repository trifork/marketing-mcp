output "value" {
  description = "The secret value."
  value       = azurerm_key_vault_secret.this.value
  sensitive   = true
}

output "id" {
  description = "The Key Vault secret ID (versioned)."
  value       = azurerm_key_vault_secret.this.id
}

output "versionless_id" {
  description = "The Key Vault secret URL without version (for container app references)."
  value       = azurerm_key_vault_secret.this.versionless_id
}
