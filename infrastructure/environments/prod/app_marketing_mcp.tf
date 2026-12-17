module "app_marketing_mcp" {
  source = "../../modules/container_app"

  name                         = local.names.container_app
  resource_group_name          = azurerm_resource_group.marketing.name
  container_app_environment_id = module.container_app_environment.id
  tags                         = local.azure.tags
  identity                     = azurerm_user_assigned_identity.mcp.id

  registry = {
    server                      = local.registry.server
    username                    = local.registry.username
    password_keyvault_secret_id = module.secret_ghcr_token.versionless_id
  }

  container = {
    name   = "marketing-mcp"
    image  = local.image
    cpu    = 0.25
    memory = "0.5Gi"
  }

  environment_variables = {
    # empty for now
  }

  secrets_from_keyvault = {
    APPLICATIONINSIGHTS_CONNECTION_STRING = azurerm_key_vault_secret.app_insights_connection_string.versionless_id
  }

  ingress = {
    external_enabled = true
    target_port      = 8809
  }

  min_replicas = 1
  max_replicas = 1
}
