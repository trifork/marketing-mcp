locals {
  app_fqdn                      = "${local.names.container_app}.${module.container_app_environment.default_domain}"
  easy_auth_secret_setting_name = "microsoft-provider-authentication-secret"
}

# ---------------------------------------------------------------------------
# Entra app registration for Easy Auth (/admin login)
# ---------------------------------------------------------------------------

resource "azuread_application" "admin" {
  display_name     = local.names.admin_app_registration
  sign_in_audience = "AzureADMyOrg"

  web {
    redirect_uris = ["https://${local.app_fqdn}/.auth/login/aad/callback"]

    implicit_grant {
      id_token_issuance_enabled = true
    }
  }

  required_resource_access {
    resource_app_id = "00000003-0000-0000-c000-000000000000" # Microsoft Graph

    resource_access {
      id   = "e1fe6dd8-ba31-4d61-89e7-88639da4683d" # User.Read
      type = "Scope"
    }
  }
}

# Enterprise app: only assigned principals may sign in
resource "azuread_service_principal" "admin" {
  client_id                    = azuread_application.admin.client_id
  app_role_assignment_required = true

  lifecycle {
    precondition {
      condition     = length(local.editor_user_object_ids) > 0
      error_message = "local.editor_user_object_ids is empty: nobody could sign in to /admin. Add the editors' Entra user object IDs in tf_locals.tf (see the deploy runbook in infrastructure/AGENTS.md)."
    }
  }
}

resource "azuread_app_role_assignment" "editors" {
  for_each            = toset(local.editor_user_object_ids)
  app_role_id         = "00000000-0000-0000-0000-000000000000" # Default access
  principal_object_id = each.value
  resource_object_id  = azuread_service_principal.admin.object_id
}

# Re-applying after 23 months replaces the secret before its 2-year expiry
resource "time_rotating" "easy_auth_secret" {
  rotation_months = 23
}

resource "azuread_application_password" "admin" {
  application_id = azuread_application.admin.id
  display_name   = "easy-auth"
  end_date       = timeadd(time_rotating.easy_auth_secret.rfc3339, "17520h") # 2 years, stable between applies

  rotate_when_changed = {
    rotation = time_rotating.easy_auth_secret.id
  }
}

resource "azurerm_key_vault_secret" "easy_auth_client_secret" {
  name         = "easy-auth-client-secret"
  value        = azuread_application_password.admin.value
  key_vault_id = azurerm_key_vault.marketing.id
  depends_on   = [azurerm_role_assignment.deployer_kv_admin]
}

# ---------------------------------------------------------------------------
# Easy Auth: everything requires login except the MCP endpoint and health checks
# ---------------------------------------------------------------------------

resource "azapi_resource" "easy_auth" {
  type      = "Microsoft.App/containerApps/authConfigs@2025-07-01"
  name      = "current"
  parent_id = module.app_marketing_mcp.id

  body = {
    properties = {
      platform = {
        enabled = true
      }
      globalValidation = {
        unauthenticatedClientAction = "RedirectToLoginPage"
        redirectToProvider          = "azureactivedirectory"
        excludedPaths               = ["/mcp", "/health", "/health/links"]
      }
      httpSettings = {
        requireHttps = true
      }
      login = {
        tokenStore = {
          enabled = false
        }
      }
      identityProviders = {
        azureActiveDirectory = {
          enabled = true
          registration = {
            clientId                = azuread_application.admin.client_id
            clientSecretSettingName = local.easy_auth_secret_setting_name
            openIdIssuer            = "https://login.microsoftonline.com/${local.azure.tenant_id}/v2.0"
          }
        }
      }
    }
  }
}
