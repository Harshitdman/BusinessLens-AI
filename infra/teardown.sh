#!/usr/bin/env bash
set -euo pipefail

PROJECT_ID="${PROJECT_ID:-${1:-}}"
REGION="${REGION:-asia-south1}"
SERVICE_NAME="${SERVICE_NAME:-vyaparlens-ai}"
REPO_NAME="${REPO_NAME:-vyaparlens-repo}"
SA_NAME="${SA_NAME:-vyaparlens-runner}"
SECRET_NAME="${SECRET_NAME:-gemini-api-key}"

if [[ -z "${PROJECT_ID}" ]]; then
  echo "Usage: PROJECT_ID=your-gcp-project ./infra/teardown.sh"
  exit 1
fi

gcloud config set project "${PROJECT_ID}"

# Delete Cloud Run service
gcloud run services delete "${SERVICE_NAME}" --region="${REGION}" --quiet || true

# Delete Artifact Registry repository
gcloud artifacts repositories delete "${REPO_NAME}" --location="${REGION}" --quiet || true

# Delete Secret Manager secret
gcloud secrets delete "${SECRET_NAME}" --quiet || true

# Delete runtime service account
gcloud iam service-accounts delete "${SA_NAME}@${PROJECT_ID}.iam.gserviceaccount.com" --quiet || true

echo "Teardown complete for ${PROJECT_ID}."
