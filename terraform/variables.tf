variable "project_id" {
  type        = string
  description = "El ID del proyecto de Google Cloud (GCP) donde se habilitará Firebase."
}

variable "site_id" {
  type        = string
  description = "El ID único para tu sitio de Firebase Hosting (por ejemplo, el nombre del subdominio en *.web.app)."
}

variable "region" {
  type        = string
  default     = "us-central1"
  description = "La región por defecto para los recursos de GCP."
}
