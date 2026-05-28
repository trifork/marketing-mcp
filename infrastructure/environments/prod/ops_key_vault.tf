resource "azurerm_key_vault" "marketing" {
  name                       = local.names.key_vault
  location                   = azurerm_resource_group.marketing.location
  resource_group_name        = azurerm_resource_group.marketing.name
  tenant_id                  = local.azure.tenant_id
  sku_name                   = "standard"
  soft_delete_retention_days = 7
  rbac_authorization_enabled = true
  tags                       = local.azure.tags
}

# Grant the deployer access to manage secrets
data "azuread_client_config" "current" {}

resource "azurerm_role_assignment" "deployer_kv_admin" {
  scope                = azurerm_key_vault.marketing.id
  role_definition_name = "Key Vault Secrets Officer"
  principal_id         = data.azuread_client_config.current.object_id

  lifecycle {
    ignore_changes = [principal_id]
  }
}

# ---------------------------------------------------------------------------
# Secrets: variable (set manually in Key Vault after first apply)
# ---------------------------------------------------------------------------

module "secret_corax_api_key" {
  source       = "../../modules/key_vault_secret"
  key_vault_id = azurerm_key_vault.marketing.id
  secret_name  = "corax-api-key"
  secret_value = "<changeme>"
  depends_on   = [azurerm_role_assignment.deployer_kv_admin]
}

module "secret_ghcr_token" {
  source       = "../../modules/key_vault_secret"
  key_vault_id = azurerm_key_vault.marketing.id
  secret_name  = "ghcr-token"
  secret_value = "<changeme>"
  depends_on   = [azurerm_role_assignment.deployer_kv_admin]
}

# ---------------------------------------------------------------------------
# Secrets: randomly generated
# ---------------------------------------------------------------------------

module "secret_mcp_api_key" {
  source             = "../../modules/key_vault_secret"
  key_vault_id       = azurerm_key_vault.marketing.id
  secret_name        = "mcp-api-key"
  is_random_password = true
  depends_on         = [azurerm_role_assignment.deployer_kv_admin]
}
