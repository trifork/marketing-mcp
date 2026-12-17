module "container_app_environment" {
  source = "../../modules/container_app_environment"

  name                = local.names.container_app_environment
  resource_group_name = azurerm_resource_group.marketing.name
  location            = azurerm_resource_group.marketing.location
  log_analytics_name  = local.names.log_analytics
  app_insights_name   = local.names.app_insights
  tags                = local.azure.tags
}
