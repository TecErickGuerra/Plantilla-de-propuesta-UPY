# 1. Habilitar la API de Firebase Hosting
resource "google_project_service" "hosting" {
  provider = google-beta
  project  = var.project_id
  service  = "firebasehosting.googleapis.com"
  disable_on_destroy = false
}

# 2. Crear el sitio de Firebase Hosting en el proyecto existente
resource "google_firebase_hosting_site" "default" {
  provider   = google-beta
  project    = var.project_id
  site_id    = var.site_id
  depends_on = [google_project_service.hosting]
}

# --- OUTPUTS ---

output "hosting_site_id" {
  value       = google_firebase_hosting_site.default.site_id
  description = "ID del sitio de Firebase Hosting creado."
}

output "hosting_site_url" {
  value       = "https://${google_firebase_hosting_site.default.site_id}.web.app"
  description = "URL predeterminada para acceder al sitio web."
}

