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
  }

  # ---------------------------------------------------------------------------
  # Container image version (update here to deploy new versions)
  # ---------------------------------------------------------------------------
  version = "0.1.0"
  image   = "${local.registry.server}/trifork/marketing-mcp:${local.version}"
}
