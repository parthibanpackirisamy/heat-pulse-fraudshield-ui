<#
.SYNOPSIS
  One-command deploy of the FraudShield UI to Google Cloud Run.

.DESCRIPTION
  Enables required APIs (first run), ensures an Artifact Registry repo exists,
  then builds + deploys via Cloud Build. The backend URL is a RUNTIME env var,
  so you can re-run this with a different -BackendUrl without any code change.

.EXAMPLE
  ./deploy.ps1 -ProjectId my-gcp-project
  ./deploy.ps1 -ProjectId my-gcp-project -BackendUrl https://fraudshield-backend-xxxxx-uc.a.run.app
  ./deploy.ps1 -ProjectId my-gcp-project -Region us-central1 -Service fraudshield-ui
#>
param(
  [Parameter(Mandatory = $true)][string]$ProjectId,
  [string]$Region = "us-central1",
  [string]$Service = "fraudshield-ui",
  [string]$BackendUrl = ""   # empty => UI runs in mock mode
)

$ErrorActionPreference = "Stop"

Write-Host "==> Using project '$ProjectId' in region '$Region'" -ForegroundColor Cyan
gcloud config set project $ProjectId | Out-Null

Write-Host "==> Enabling required services (safe to re-run)..." -ForegroundColor Cyan
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com

Write-Host "==> Ensuring Artifact Registry repo 'apps' exists..." -ForegroundColor Cyan
$repo = gcloud artifacts repositories describe apps --location $Region --format="value(name)" 2>$null
if (-not $repo) {
  gcloud artifacts repositories create apps `
    --repository-format=docker `
    --location $Region `
    --description "App images"
}

Write-Host "==> Building and deploying via Cloud Build..." -ForegroundColor Cyan
gcloud builds submit --config cloudbuild.yaml `
  --substitutions "_REGION=$Region,_SERVICE=$Service,_BACKEND_URL=$BackendUrl"

$url = gcloud run services describe $Service --region $Region --format="value(status.url)"
Write-Host ""
Write-Host "==> Deployed. Public URL (share this):" -ForegroundColor Green
Write-Host "    $url" -ForegroundColor Green
if (-not $BackendUrl) {
  Write-Host "    (Running in MOCK mode. Re-run with -BackendUrl <url> to use the real backend.)" -ForegroundColor Yellow
}
