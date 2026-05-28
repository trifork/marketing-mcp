output "id" {
  description = "Resource ID of the container app."
  value       = azurerm_container_app.this.id
}

output "name" {
  description = "Name of the container app."
  value       = azurerm_container_app.this.name
}

output "ingress_fqdn" {
  description = "Ingress FQDN if ingress is enabled."
  value       = try(azurerm_container_app.this.ingress[0].fqdn, null)
}

output "latest_revision_fqdn" {
  description = "Container Apps latest revision FQDN."
  value       = azurerm_container_app.this.latest_revision_fqdn
}
