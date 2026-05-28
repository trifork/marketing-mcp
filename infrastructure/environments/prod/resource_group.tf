resource "azurerm_resource_group" "marketing" {
  name     = local.azure.resource_group_name
  location = local.azure.location
  tags     = local.azure.tags
}
