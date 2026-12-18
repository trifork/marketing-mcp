# infrastructure/AGENTS.md

- Terraform has no CI. It is applied by hand from `environments/prod`.
  - Agents may run `terraform fmt` and `terraform validate`.
  - Agents run `terraform plan` only after the user agrees, because it takes a lock on the shared state in `rg-corax-tfstate` / `coraxinfrastate`.
  - Agents never run `apply` or `destroy`. The user runs apply, the one-time SQL and Key Vault secret values from the deploy runbook; agents prepare the code and the runbook.
  - Wrap `terraform` commands in `timeout` and pass `-input=false`, so a prompt can't hang the session.
- Prod runs the image tag pinned in `tf_locals.tf` (`local.version`), which is changed by hand at deploy time. CI's `latest` tag isn't what prod pulls.
- The `ghcr-token` Key Vault secret is a `<changeme>` placeholder in Terraform. The real value is set by hand in Azure.
- The Container App runs as the user-assigned identity `id-marketing-mcp-prod` (`ops_managed_identity.tf`). Reuse it for Azure SQL. Don't create another identity.
- The Azure SQL Entra admin is the developer group `marketing-mcp-admins` (`45bf3ea2-c4f2-4af2-90a7-75f11fc7c2e5`). It grants SQL access only.
  - Who may use `/admin` is controlled by assignment to the Easy Auth enterprise app, not by this group.
  - The app's DB user is created by the one-time SQL in the deploy runbook.
- Azure SQL uses the public endpoint with "Allow Azure services" plus firewall rules for developer IPs. Don't add a private endpoint or VNet.
- `azurerm` has no Easy Auth block for Container Apps. Use `azapi_resource` of type `Microsoft.App/containerApps/authConfigs`, which means adding the `azapi` provider to `tf_provider.tf`.
- The availability tests in `ops_monitoring.tf` call `/health` and `/health/links` every 15 minutes. These endpoints must stay unauthenticated, must not wake the database, and must not be used as the liveness probe.
- `min_replicas = max_replicas = 1` is a design invariant: the MCP cache lives in memory and is swapped on save. Don't scale out.

Verify (from the repo root):

```sh
terraform fmt -check -recursive infrastructure
terraform -chdir=infrastructure/environments/prod init -backend=false
terraform -chdir=infrastructure/environments/prod validate
```
