variable "name" {
  description = "Name for the Container App Environment."
  type        = string
}

variable "log_analytics_name" {
  description = "Name for the Log Analytics workspace."
  type        = string
}

variable "app_insights_name" {
  description = "Name for the Application Insights component."
  type        = string
}

variable "resource_group_name" {
  description = "Azure resource group hosting the Container App Environment."
  type        = string
}

variable "location" {
  description = "Azure region for the Container App Environment."
  type        = string
}

variable "infrastructure_subnet_id" {
  description = "Subnet used by the Container App Environment. Null for environments without VNet integration."
  type        = string
  default     = null
}

variable "tags" {
  description = "Common tags applied to resources."
  type        = map(string)
  default     = {}
}
