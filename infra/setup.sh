#!/usr/bin/env bash
set -euo pipefail

# Idempotent GCP setup script for VyaparLens AI (Target budget <= $5/month)
PROJECT_ID="${PROJECT_ID:-${1:-}}"
REGION="${REGION:-asia-south1}"
BILLING_ACCOUNT="${BILLING_ACCOUNT:-}"
SERVICE_NAME="${SERVICE_NAME:-vyaparlens-ai}"
REPO_NAME="${REPO_NAME:-vyaparlens-repo}"
SA_NAME="${SA_NAME:-vyaparlens-runner}"
SECRET_NAME="${SECRET_NAME:-gemini-api-key}"

if [[ -z "${PROJECT_ID}" ]]; then
  echo "Usage: PROJECT_ID=your-gcp-project [BILLING_ACCOUNT=XXXXXX-XXXXXX-XXXXXX] ./infra/setup.sh"
  exit 1
fi

SA_EMAIL="${SA_NAME}@${PROJECT_ID}.iam.gserviceaccount.com"

# 1. Configure default gcloud project and Cloud Run region
gcloud config set project "${PROJECT_ID}"
gcloud config set run/region "${REGION}"

# 2. Enable required scale-to-zero APIs (Cloud Run, Artifact Registry, Secret Manager, Cloud Build, Monitoring, Budgets)
gcloud services enable \
  run.googleapis.com \
  artifactregistry.googleapis.com \
  secretmanager.googleapis.com \
  cloudbuild.googleapis.com \
  logging.googleapis.com \
  monitoring.googleapis.com \
  billingbudgets.googleapis.com

# 3. Create dedicated least-privilege runtime service account (never use default compute SA)
gcloud iam service-accounts describe "${SA_EMAIL}" >/dev/null 2>&1 || \
  gcloud iam service-accounts create "${SA_NAME}" \
    --display-name="VyaparLens AI Cloud Run Runtime"

# 4. Grant logging and metric writer roles to the runtime service account
gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
  --member="serviceAccount:${SA_EMAIL}" \
  --role="roles/logging.logWriter" --quiet >/dev/null

gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
  --member="serviceAccount:${SA_EMAIL}" \
  --role="roles/monitoring.metricWriter" --quiet >/dev/null

# 5. Create Artifact Registry Docker repository for container images
gcloud artifacts repositories describe "${REPO_NAME}" --location="${REGION}" >/dev/null 2>&1 || \
  gcloud artifacts repositories create "${REPO_NAME}" \
    --repository-format=docker \
    --location="${REGION}" \
    --description="VyaparLens AI container images"

# 6. Create Secret Manager secret container for GEMINI_API_KEY (value added separately so secrets never hit disk/git)
gcloud secrets describe "${SECRET_NAME}" >/dev/null 2>&1 || \
  gcloud secrets create "${SECRET_NAME}" --replication-policy="automatic"

# 7. Grant runtime service account read-only access to the Gemini API key secret
gcloud secrets add-iam-policy-binding "${SECRET_NAME}" \
  --member="serviceAccount:${SA_EMAIL}" \
  --role="roles/secretmanager.secretAccessor" --quiet >/dev/null

# 8. Create $5 USD monthly budget alert at 50%, 90%, and 100% if BILLING_ACCOUNT is provided
if [[ -n "${BILLING_ACCOUNT}" ]]; then
  gcloud billing budgets create \
    --billing-account="${BILLING_ACCOUNT}" \
    --display-name="VyaparLens AI $5 Monthly Cap" \
    --budget-amount=5USD \
    --threshold-rule=percent=0.5 \
    --threshold-rule=percent=0.9 \
    --threshold-rule=percent=1.0 || true
else
  echo "Note: Set BILLING_ACCOUNT env var to create the 50%/90%/100% \$5 budget alert automatically."
fi

echo "Setup complete. Next: add your key version with:"
echo "  printf '%s' \"\$GEMINI_API_KEY\" | gcloud secrets versions add ${SECRET_NAME} --data-file=-"
