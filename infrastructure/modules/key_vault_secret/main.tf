resource "random_password" "this" {
  count   = var.is_random_password ? 1 : 0
  length  = 32
  special = false
}

resource "azurerm_key_vault_secret" "this" {
  name         = var.secret_name
  value        = var.is_random_password ? random_password.this[0].result : var.secret_value
  key_vault_id = var.key_vault_id

  lifecycle {
    ignore_changes = [value, expiration_date]
  }
}
