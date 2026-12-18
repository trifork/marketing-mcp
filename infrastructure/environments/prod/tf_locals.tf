locals {
  environment = "prod"

  azure = {
    subscription_id = "955dd6ce-3de0-447f-9eca-3c03955d0116"
    tenant_id       = "71fc5d3e-dd2d-4818-bd3a-f1b1ac3b7bbf"

    resource_group_name = "rg-marketing"
    location            = "swedencentral"

    tags = {
      Environment = upper(local.environment)
      Project     = "marketing-mcp"
    }
  }

  registry = {
    server   = "ghcr.io"
    username = "trifork"
  }

  names = {
    container_app             = "ca-marketing-mcp-${local.environment}"
    container_app_environment = "cae-marketing-${local.environment}"
    identity                  = "id-marketing-mcp-${local.environment}"
    key_vault                 = "kv-marketing-trifrk-${local.environment}" # Max 24 chars
    log_analytics             = "log-marketing-${local.environment}"
    app_insights              = "appi-marketing-mcp-${local.environment}"
    action_group              = "ag-marketing-mcp-${local.environment}"
    sql_server                = "sql-marketing-mcp-${local.environment}"
    sql_database              = "sqldb-marketing-mcp-${local.environment}"
    admin_app_registration    = "app-marketing-mcp-admin-${local.environment}"
  }

  alert_email = "mki@trifork.com"

  sql = {
    # Entra admin of the SQL server; grants SQL access only, never /admin access
    admin_group = {
      name      = "marketing-mcp-admins"
      object_id = "45bf3ea2-c4f2-4af2-90a7-75f11fc7c2e5"
    }

    allowed_ip_ranges = [
      { name = "trifork-vpn-primary", cidr = "77.66.82.112/30" },
      { name = "trifork-vpn-secondary", cidr = "92.62.194.140/30" },
      { name = "copenhagen-gdanskgade-triforkng", cidr = "83.151.150.114/31" },
      { name = "aalborg-skibbrogade-triforkng", cidr = "152.115.207.216/29" },
    ]
  }

  # Assigned to the Easy Auth enterprise app: the people who may use /admin.
  # Group assignment needs Entra ID P1/P2. Without it, list the editors' user object IDs
  # in editor_user_object_ids; that replaces the group assignment with per-user ones.
  editors_group = {
    name      = "marketing-mcp-editors"
    object_id = "f643a48c-5277-420a-80c7-728d0d95e72b"
  }
  editor_user_object_ids = []

  version = "0.2.4"
  image   = "${local.registry.server}/trifork/marketing-mcp:${local.version}"
}
