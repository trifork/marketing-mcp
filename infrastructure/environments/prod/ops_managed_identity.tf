resource "azurerm_user_assigned_identity" "mcp" {
  name                = local.names.identity
  resource_group_name = azurerm_resource_group.marketing.name
  location            = azurerm_resource_group.marketing.location
  tags                = local.azure.tags
}

# Grant the identity permission to read Key Vault secrets
resource "azurerm_role_assignment" "mcp_kv_secrets_user" {
  scope                = azurerm_key_vault.marketing.id
  role_definition_name = "Key Vault Secrets User"
  principal_id         = azurerm_user_assigned_identity.mcp.principal_id
}
