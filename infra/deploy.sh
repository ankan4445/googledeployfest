#!/usr/bin/env bash
# One-shot deploy to Cloud Run — run this on hackathon day
# Usage: ./infra/deploy.sh <GCP_PROJECT_ID> [REGION]

set -euo pipefail

PROJECT_ID="${1:?Usage: deploy.sh <GCP_PROJECT_ID> [REGION]}"
REGION="${2:-us-central1}"
TAG="latest"

echo "==> Deploying to project: $PROJECT_ID  region: $REGION"

# --- Backend ---
echo "==> Building backend..."
docker build -t "gcr.io/$PROJECT_ID/deployfest-backend:$TAG" ./backend

echo "==> Pushing backend..."
docker push "gcr.io/$PROJECT_ID/deployfest-backend:$TAG"

echo "==> Deploying backend to Cloud Run..."
gcloud run deploy deployfest-backend \
  --image="gcr.io/$PROJECT_ID/deployfest-backend:$TAG" \
  --region="$REGION" \
  --platform=managed \
  --allow-unauthenticated \
  --set-env-vars="GCP_PROJECT_ID=$PROJECT_ID,GCP_LOCATION=$REGION" \
  --project="$PROJECT_ID"

BACKEND_URL=$(gcloud run services describe deployfest-backend \
  --region="$REGION" --project="$PROJECT_ID" \
  --format="value(status.url)")
echo "==> Backend live at: $BACKEND_URL"

# --- Frontend ---
echo "==> Building frontend..."
docker build \
  --build-arg BACKEND_URL="$BACKEND_URL" \
  -t "gcr.io/$PROJECT_ID/deployfest-frontend:$TAG" ./frontend

echo "==> Pushing frontend..."
docker push "gcr.io/$PROJECT_ID/deployfest-frontend:$TAG"

echo "==> Deploying frontend to Cloud Run..."
gcloud run deploy deployfest-frontend \
  --image="gcr.io/$PROJECT_ID/deployfest-frontend:$TAG" \
  --region="$REGION" \
  --platform=managed \
  --allow-unauthenticated \
  --set-env-vars="BACKEND_URL=$BACKEND_URL" \
  --project="$PROJECT_ID"

FRONTEND_URL=$(gcloud run services describe deployfest-frontend \
  --region="$REGION" --project="$PROJECT_ID" \
  --format="value(status.url)")

echo ""
echo "======================================"
echo "  DEPLOY COMPLETE"
echo "  Frontend: $FRONTEND_URL"
echo "  Backend:  $BACKEND_URL"
echo "======================================"
