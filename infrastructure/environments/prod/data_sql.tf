resource "azurerm_mssql_server" "marketing" {
  name                          = local.names.sql_server
  resource_group_name           = azurerm_resource_group.marketing.name
  location                      = azurerm_resource_group.marketing.location
  version                       = "12.0"
  minimum_tls_version           = "1.2"
  public_network_access_enabled = true
  tags                          = local.azure.tags

  # Entra-only: no SQL admin login or password exists
  azuread_administrator {
    login_username              = local.sql.admin_group.name
    object_id                   = local.sql.admin_group.object_id
    tenant_id                   = local.azure.tenant_id
    azuread_authentication_only = true
  }
}

# Azure SQL Database free offer: serverless, auto-pauses, bills overage instead of stopping.
# azapi because azurerm_mssql_database has no useFreeLimit / freeLimitExhaustionBehavior.
resource "azapi_resource" "sql_database" {
  type      = "Microsoft.Sql/servers/databases@2023-08-01"
  name      = local.names.sql_database
  parent_id = azurerm_mssql_server.marketing.id
  location  = azurerm_resource_group.marketing.location
  tags      = local.azure.tags

  body = {
    sku = {
      name     = "GP_S_Gen5_2"
      tier     = "GeneralPurpose"
      family   = "Gen5"
      capacity = 2
    }
    properties = {
      useFreeLimit                     = true
      freeLimitExhaustionBehavior      = "BillOverUsage"
      autoPauseDelay                   = 15
      minCapacity                      = 0.5
      maxSizeBytes                     = 34359738368 # 32 GB, the free-offer maximum
      zoneRedundant                    = false
      requestedBackupStorageRedundancy = "Local"
    }
  }
}

# The 0.0.0.0 rule is Azure's "Allow Azure services" switch (the Container App has no static outbound IP)
resource "azurerm_mssql_firewall_rule" "azure_services" {
  name             = "allow-azure-services"
  server_id        = azurerm_mssql_server.marketing.id
  start_ip_address = "0.0.0.0"
  end_ip_address   = "0.0.0.0"
}

resource "azurerm_mssql_firewall_rule" "allowed" {
  for_each         = { for r in local.sql.allowed_ip_ranges : r.name => r }
  name             = each.value.name
  server_id        = azurerm_mssql_server.marketing.id
  start_ip_address = cidrhost(each.value.cidr, 0)
  end_ip_address   = cidrhost(each.value.cidr, pow(2, 32 - tonumber(split("/", each.value.cidr)[1])) - 1)
}
