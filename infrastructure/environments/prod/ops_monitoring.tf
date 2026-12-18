resource "azurerm_monitor_action_group" "alerts" {
  name                = local.names.action_group
  resource_group_name = azurerm_resource_group.marketing.name
  short_name          = "mcp-alerts"
  tags                = local.azure.tags

  email_receiver {
    name                    = "alert-email"
    email_address           = local.alert_email
    use_common_alert_schema = true
  }
}

# ---------------------------------------------------------------------------
# Availability tests: 15 min is the longest interval Azure supports
# ---------------------------------------------------------------------------

locals {
  health_checks = {
    health = {
      path        = "/health"
      timeout     = 30
      severity    = 1
      description = "Marketing MCP server is unreachable or unhealthy."
    }
    health-links = {
      path        = "/health/links"
      timeout     = 90 # A cold link check can take up to 60 s
      severity    = 3
      description = "brand.trifork.com links referenced by the marketing MCP tools are broken."
    }
  }
}

resource "azurerm_application_insights_standard_web_test" "health" {
  for_each = local.health_checks

  name                    = "webtest-${each.key}"
  resource_group_name     = azurerm_resource_group.marketing.name
  location                = azurerm_resource_group.marketing.location
  application_insights_id = module.container_app_environment.app_insights_id
  geo_locations           = ["emea-nl-ams-azr"] # West Europe
  frequency               = 900
  timeout                 = each.value.timeout
  retry_enabled           = true
  enabled                 = true
  description             = each.value.description
  tags                    = local.azure.tags

  request {
    url                              = "https://${module.app_marketing_mcp.ingress_fqdn}${each.value.path}"
    parse_dependent_requests_enabled = false
  }

  validation_rules {
    expected_status_code = 200
  }

  # Azure adds a hidden-link tag pointing at the App Insights component
  lifecycle {
    ignore_changes = [tags]
  }
}

resource "azurerm_monitor_metric_alert" "health" {
  for_each = local.health_checks

  name                = "alert-${each.key}"
  resource_group_name = azurerm_resource_group.marketing.name
  scopes              = [azurerm_application_insights_standard_web_test.health[each.key].id, module.container_app_environment.app_insights_id]
  description         = each.value.description
  severity            = each.value.severity
  frequency           = "PT5M"
  window_size         = "PT15M"
  tags                = local.azure.tags

  application_insights_web_test_location_availability_criteria {
    web_test_id           = azurerm_application_insights_standard_web_test.health[each.key].id
    component_id          = module.container_app_environment.app_insights_id
    failed_location_count = 1
  }

  action {
    action_group_id = azurerm_monitor_action_group.alerts.id
  }
}

# ---------------------------------------------------------------------------
# Azure SQL free offer: warn before the monthly free vCore seconds run out
# ---------------------------------------------------------------------------

resource "azurerm_monitor_metric_alert" "sql_free_amount" {
  name                = "alert-sql-free-amount-remaining"
  resource_group_name = azurerm_resource_group.marketing.name
  scopes              = [azapi_resource.sql_database.id]
  description         = "Less than 10% of the Azure SQL free monthly vCore seconds remain; overage is billed (BillOverUsage)."
  severity            = 2
  frequency           = "PT1H"
  window_size         = "PT1H"
  tags                = local.azure.tags

  criteria {
    metric_namespace = "Microsoft.Sql/servers/databases"
    metric_name      = "free_amount_remaining"
    aggregation      = "Minimum"
    operator         = "LessThan"
    threshold        = 10000 # of 100,000 vCore seconds per month
  }

  action {
    action_group_id = azurerm_monitor_action_group.alerts.id
  }
}

# ---------------------------------------------------------------------------
# Dashboard
# ---------------------------------------------------------------------------

resource "random_uuid" "workbook" {}

resource "azurerm_application_insights_workbook" "dashboard" {
  name                = random_uuid.workbook.result
  resource_group_name = azurerm_resource_group.marketing.name
  location            = azurerm_resource_group.marketing.location
  display_name        = "Marketing MCP"
  source_id           = lower(module.container_app_environment.app_insights_id)
  data_json           = file("${path.module}/workbook.json")
  tags                = local.azure.tags
}
