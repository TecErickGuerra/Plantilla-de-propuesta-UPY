# Guía de Integración de Terraform y Firebase Hosting

Esta guía detalla los pasos para configurar e integrar **Terraform** en tu proyecto y desplegar tu sitio web en **Firebase Hosting**.

---

## 🛠️ Requisitos Previos

1. **Google Cloud SDK (gcloud CLI)**: Terraform necesita credenciales locales para interactuar con Google Cloud. Si no lo tienes instalado, puedes descargarlo de [Google Cloud SDK](https://cloud.google.com/sdk/docs/install).
2. **Acceso a un Proyecto**: Debes tener un proyecto en Google Cloud / Firebase creado o crear uno nuevo en la [Consola de Firebase](https://console.firebase.google.com/).

---

## 📋 Pasos para el Despliegue

### Paso 1: Autenticación en Google Cloud para Terraform
Abre tu terminal en Windows (PowerShell) y ejecuta la autenticación de credenciales por defecto:

```powershell
gcloud auth application-default login
```
*Esto abrirá una ventana de tu navegador web para que inicies sesión con tu cuenta de Google. Terraform utilizará estas credenciales de forma automática.*

---

### Paso 2: Configuración de Variables de Terraform
1. Ve al directorio `terraform`.
2. Duplica el archivo `terraform.tfvars.example` y nómbralo `terraform.tfvars`.
3. Edita los valores en `terraform.tfvars` con los datos de tu proyecto:

```hcl
# terraform/terraform.tfvars
project_id = "tu-gcp-project-id"        # Reemplaza por tu ID de proyecto real
site_id    = "nombre-de-tu-sitio-web"   # Reemplaza por el ID único que deseas para tu sitio web
region     = "us-central1"
```

---

### Paso 3: Inicializar y Aplicar Terraform
Ejecuta los siguientes comandos desde el directorio `terraform` para inicializar y desplegar la infraestructura:

```powershell
# Entrar al directorio de terraform
cd terraform

# Inicializar los proveedores de Terraform
terraform init

# Generar y revisar el plan de ejecución
terraform plan

# Aplicar los cambios para habilitar las APIs y crear el sitio hosting
terraform apply
```
*Cuando te pregunte `Do you want to perform these actions?`, escribe `yes` y presiona Enter.*

Al finalizar, Terraform mostrará los outputs de tu consola, tales como el **hosting_site_url** (ej. `https://tu-sitio.web.app`) y el **web_app_id**.

---

### Paso 4: Configurar Firebase CLI
1. Abre el archivo [.firebaserc](file:///c:/Users/Usuario/OneDrive%20-%20Instituto%20Tecnol%C3%B3gico%20de%20Software/Escritorio/ProyectosUPY/PlantillaPropuesta_UPY/.firebaserc) en la raíz del proyecto.
2. Reemplaza `"nombre-de-tu-proyecto-gcp"` por tu **project_id** real.

```json
{
  "projects": {
    "default": "tu-gcp-project-id"
  }
}
```

---

### Paso 5: Autenticar Firebase CLI y Desplegar
Desde la **raíz del proyecto** (donde se encuentran `firebase.json` e `index.html`), ejecuta los siguientes comandos para subir tu código web:

```powershell
# Asegúrate de estar en la raíz de tu proyecto
cd ..

# Iniciar sesión en el CLI de Firebase
firebase login

# Desplegar los archivos estáticos en Firebase Hosting
firebase deploy --only hosting
```

---

## 🔍 Estructura del Proyecto de Terraform

*   [providers.tf](file:///c:/Users/Usuario/OneDrive%20-%20Instituto%20Tecnol%C3%B3gico%20de%20Software/Escritorio/ProyectosUPY/PlantillaPropuesta_UPY/terraform/providers.tf): Define el uso de los proveedores `google` y `google-beta`.
*   [main.tf](file:///c:/Users/Usuario/OneDrive%20-%20Instituto%20Tecnol%C3%B3gico%20de%20Software/Escritorio/ProyectosUPY/PlantillaPropuesta_UPY/terraform/main.tf): Habilita los servicios `firebase` e `hosting`, asocia el proyecto de Google Cloud con Firebase, crea una aplicación web de Firebase y crea el sitio de Hosting.
*   [variables.tf](file:///c:/Users/Usuario/OneDrive%20-%20Instituto%20Tecnol%C3%B3gico%20de%20Software/Escritorio/ProyectosUPY/PlantillaPropuesta_UPY/terraform/variables.tf): Define las variables utilizadas por Terraform.
*   [firebase.json](file:///c:/Users/Usuario/OneDrive%20-%20Instituto%20Tecnol%C3%B3gico%20de%20Software/Escritorio/ProyectosUPY/PlantillaPropuesta_UPY/firebase.json): Configura las reglas de despliegue de Firebase para subir los recursos de la raíz (`index.html`, `css/`, `js/`, `assets/`, `pages/`) ignorando archivos de configuración locales.
