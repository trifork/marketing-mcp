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
    DB_SERVER              = azurerm_mssql_server.marketing.fully_qualified_domain_name
    DB_NAME                = azapi_resource.sql_database.name
    DB_AUTH                = "managed-identity"
    AZURE_CLIENT_ID        = azurerm_user_assigned_identity.mcp.client_id
    ADMIN_EDITORS_GROUP_ID = local.editors_group_id
  }

  secrets_from_keyvault = {
    APPLICATIONINSIGHTS_CONNECTION_STRING = azurerm_key_vault_secret.app_insights_connection_string.versionless_id
  }

  platform_secrets_from_keyvault = {
    (local.easy_auth_secret_setting_name) = azurerm_key_vault_secret.easy_auth_client_secret.versionless_id
  }

  # /health answers 503 until the brand is loaded; it never queries the DB
  readiness_probe = {
    path = "/health"
    port = 8809
  }

  ingress = {
    external_enabled = true
    target_port      = 8809
    allow_insecure   = false
  }

  min_replicas = 1
  max_replicas = 1
}
