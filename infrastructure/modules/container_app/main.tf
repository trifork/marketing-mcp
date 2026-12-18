locals {
  sorted_env_vars = {
    for name in sort(keys(var.environment_variables)) : name => var.environment_variables[name]
  }

  sorted_secrets = {
    for name in sort(keys(var.secrets_from_keyvault)) : name => var.secrets_from_keyvault[name]
  }

  # Merge sidecar secrets with main container secrets for the top-level secret block
  sidecar_secret_maps = [
    for sidecar in var.sidecars : sidecar.secrets_from_keyvault == null ? {} : sidecar.secrets_from_keyvault
  ]

  sidecar_secrets_from_keyvault = length(local.sidecar_secret_maps) == 0 ? {} : merge(local.sidecar_secret_maps...)
  all_secrets_from_keyvault     = merge(var.secrets_from_keyvault, local.sidecar_secrets_from_keyvault)

  sorted_all_secrets = {
    for name in sort(keys(local.all_secrets_from_keyvault)) : name => local.all_secrets_from_keyvault[name]
  }

  # Detect conflicting secret IDs across main container and sidecars
  all_secret_names = distinct(concat(
    keys(var.secrets_from_keyvault),
    flatten([for sidecar in var.sidecars : keys(sidecar.secrets_from_keyvault == null ? {} : sidecar.secrets_from_keyvault)])
  ))

  secret_conflicts = [
    for name in local.all_secret_names : name
    if length(distinct(compact(concat(
      [lookup(var.secrets_from_keyvault, name, null)],
      [for sidecar in var.sidecars : lookup(sidecar.secrets_from_keyvault == null ? {} : sidecar.secrets_from_keyvault, name, null)]
    )))) > 1
  ]

  # Identity: UserAssigned when provided, SystemAssigned when null
  identity_type = var.identity != null ? "UserAssigned" : "SystemAssigned"
  identity_ids  = var.identity != null ? [var.identity] : null
}

resource "azurerm_container_app" "this" {
  name                         = var.name
  container_app_environment_id = var.container_app_environment_id
  resource_group_name          = var.resource_group_name
  revision_mode                = var.revision_mode
  tags                         = var.tags
  workload_profile_name        = var.workload_profile_name

  identity {
    type         = local.identity_type
    identity_ids = local.identity_ids
  }

  dynamic "registry" {
    for_each = var.registry != null ? [var.registry] : []
    content {
      server               = registry.value.server
      username             = registry.value.username
      password_secret_name = "registry-password"
    }
  }

  template {
    container {
      name   = var.container.name
      image  = var.container.image
      cpu    = var.container.cpu
      memory = var.container.memory

      command = lookup(var.container, "command", null)
      args    = lookup(var.container, "args", null)

      dynamic "env" {
        for_each = local.sorted_env_vars
        content {
          name  = env.key
          value = env.value
        }
      }

      dynamic "env" {
        for_each = local.sorted_secrets
        content {
          name        = env.key
          secret_name = lower(replace(replace(env.key, "_", "-"), ".", "-"))
        }
      }

      dynamic "volume_mounts" {
        for_each = coalesce(try(var.container.volume_mounts, null), [])
        content {
          name     = volume_mounts.value.name
          path     = volume_mounts.value.path
          sub_path = lookup(volume_mounts.value, "sub_path", null)
        }
      }

      dynamic "readiness_probe" {
        for_each = var.readiness_probe == null ? [] : [var.readiness_probe]
        content {
          transport               = "HTTP"
          path                    = readiness_probe.value.path
          port                    = readiness_probe.value.port
          interval_seconds        = readiness_probe.value.interval_seconds
          failure_count_threshold = readiness_probe.value.failure_count_threshold
        }
      }
    }

    dynamic "container" {
      for_each = { for sidecar in var.sidecars : sidecar.name => sidecar }
      iterator = sidecar
      content {
        name   = sidecar.value.name
        image  = sidecar.value.image
        cpu    = sidecar.value.cpu
        memory = sidecar.value.memory

        command = lookup(sidecar.value, "command", null)
        args    = lookup(sidecar.value, "args", null)

        dynamic "env" {
          for_each = {
            for name in sort(keys(
              sidecar.value.environment_variables == null ? {} : sidecar.value.environment_variables
              )) : name => (
              sidecar.value.environment_variables == null ? {} : sidecar.value.environment_variables
            )[name]
          }
          content {
            name  = env.key
            value = env.value
          }
        }

        dynamic "env" {
          for_each = {
            for name in sort(keys(
              sidecar.value.secrets_from_keyvault == null ? {} : sidecar.value.secrets_from_keyvault
              )) : name => (
              sidecar.value.secrets_from_keyvault == null ? {} : sidecar.value.secrets_from_keyvault
            )[name]
          }
          content {
            name        = env.key
            secret_name = lower(replace(replace(env.key, "_", "-"), ".", "-"))
          }
        }

        dynamic "volume_mounts" {
          for_each = coalesce(try(sidecar.value.volume_mounts, null), [])
          content {
            name     = volume_mounts.value.name
            path     = volume_mounts.value.path
            sub_path = lookup(volume_mounts.value, "sub_path", null)
          }
        }
      }
    }

    dynamic "volume" {
      for_each = var.volumes
      content {
        name          = volume.value.name
        storage_type  = lookup(volume.value, "storage_type", null)
        storage_name  = lookup(volume.value, "storage_name", null)
        mount_options = lookup(volume.value, "mount_options", null)
      }
    }

    min_replicas = var.min_replicas
    max_replicas = var.max_replicas

    dynamic "http_scale_rule" {
      for_each = var.http_scale_rule == null ? [] : [var.http_scale_rule]
      content {
        name                = http_scale_rule.value.name
        concurrent_requests = http_scale_rule.value.concurrent_requests
      }
    }
  }

  # Registry auth: PAT token fetched from Key Vault at runtime
  dynamic "secret" {
    for_each = var.registry != null ? [var.registry] : []
    content {
      name                = "registry-password"
      key_vault_secret_id = secret.value.password_keyvault_secret_id
      identity            = var.identity
    }
  }

  dynamic "secret" {
    for_each = local.sorted_all_secrets
    content {
      name                = lower(replace(replace(secret.key, "_", "-"), ".", "-"))
      key_vault_secret_id = secret.value
      identity            = var.identity
    }
  }

  dynamic "secret" {
    for_each = var.platform_secrets_from_keyvault
    content {
      name                = secret.key
      key_vault_secret_id = secret.value
      identity            = var.identity
    }
  }

  dynamic "ingress" {
    for_each = var.ingress == null ? [] : [var.ingress]
    content {
      external_enabled           = ingress.value.external_enabled
      target_port                = ingress.value.target_port
      transport                  = lookup(ingress.value, "transport", null)
      allow_insecure_connections = lookup(ingress.value, "allow_insecure", null)

      traffic_weight {
        percentage      = 100
        latest_revision = true
      }
    }
  }

  lifecycle {
    precondition {
      condition     = length(local.secret_conflicts) == 0
      error_message = "All containers must reference the same Key Vault secret ID for a given secret name; conflicting names: ${join(", ", local.secret_conflicts)}."
    }
  }
}
