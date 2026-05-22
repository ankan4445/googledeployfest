# Analyzer Setup Guide

Full instructions to get the multi-agent analyzer running from scratch.

---

## Prerequisites

| Tool | Version | Install |
|---|---|---|
| Node.js | 22+ | https://nodejs.org |
| gcloud CLI | latest | https://cloud.google.com/sdk/docs/install |
| Docker | 24+ | https://docs.docker.com/get-docker/ |

---

## Step 1 — Create a GCP Project

```bash
# Create a new project (skip if you already have one)
gcloud projects create deployfest-2026 --name="DeployFest 2026"

# Set it as default
gcloud config set project deployfest-2026

# Link a billing account (required for Vertex AI)
# List your billing accounts:
gcloud billing accounts list

# Link the account to your project:
gcloud billing projects link deployfest-2026 \
  --billing-account=XXXXXX-XXXXXX-XXXXXX
```

---

## Step 2 — Enable Required APIs

```bash
gcloud services enable \
  aiplatform.googleapis.com \
  run.googleapis.com \
  cloudbuild.googleapis.com \
  secretmanager.googleapis.com \
  firestore.googleapis.com
```

This takes ~60 seconds. You can verify:
```bash
gcloud services list --enabled --filter="name:(aiplatform OR run OR cloudbuild)"
```

---

## Step 3 — Authenticate (Application Default Credentials)

Genkit and the Vertex AI SDK use **Application Default Credentials (ADC)** — no API keys needed for local dev.

```bash
# Log in with your Google account
gcloud auth login

# Set up ADC (this is what the SDK uses)
gcloud auth application-default login

# Verify
gcloud auth application-default print-access-token
```

> For Cloud Run production, no extra config is needed — the service account attached to the Cloud Run instance automatically gets ADC.

---

## Step 4 — (Optional) Firebase Setup

Only needed if you set `ENABLE_FIRESTORE=true`.

### 4a. Create a Firestore database

```bash
# Create a Firestore database in native mode
gcloud firestore databases create --location=asia-south1
```

### 4b. Grant permissions

```bash
# Your user account needs Firestore write access
gcloud projects add-iam-policy-binding deployfest-2026 \
  --member="user:YOUR_EMAIL@gmail.com" \
  --role="roles/datastore.user"
```

### 4c. Firebase Console (optional UI)

Go to https://console.firebase.google.com → Add project → select your existing GCP project.
This gives you a real-time Firestore UI to view saved analyses.

---

## Step 5 — Configure Environment

```bash
cd analyzer
cp .env.example .env
```

Edit `.env`:
```env
GCP_PROJECT_ID=deployfest-2026
GCP_LOCATION=us-central1

# Only needed if ENABLE_FIRESTORE=true
FIREBASE_PROJECT_ID=deployfest-2026
ENABLE_FIRESTORE=false
```

---

## Step 6 — Install & Run

```bash
cd analyzer
npm install

# Run the CLI analyzer
npm run analyze
# Or pass the problem statement as an argument:
npm run analyze -- "Build a system that helps users..."
```

You will see the multi-agent pipeline run step-by-step and then print a full color-coded analysis.

---

## Step 7 — Deploy to Cloud Run (optional)

If you want to expose the analyzer as an HTTP API:

```bash
# From repo root
PROJECT_ID=deployfest-2026
REGION=us-central1

docker build -t gcr.io/$PROJECT_ID/deployfest-analyzer ./analyzer
docker push gcr.io/$PROJECT_ID/deployfest-analyzer

gcloud run deploy deployfest-analyzer \
  --image=gcr.io/$PROJECT_ID/deployfest-analyzer \
  --region=$REGION \
  --platform=managed \
  --allow-unauthenticated \
  --set-env-vars="GCP_PROJECT_ID=$PROJECT_ID,GCP_LOCATION=$REGION" \
  --project=$PROJECT_ID
```

Then call it:
```bash
curl -X POST https://<your-cloud-run-url>/analyze \
  -H "Content-Type: application/json" \
  -d '{"problemStatement": "Your problem here", "teamSize": 4, "buildHours": 7}'
```

---

## Step 8 — Cloud Run Service Account (for production IAM)

For deployed Cloud Run services to call Vertex AI, grant the service account access:

```bash
# Get the default Cloud Run service account
SA="$(gcloud projects describe $PROJECT_ID --format='value(projectNumber)')-compute@developer.gserviceaccount.com"

# Grant Vertex AI access
gcloud projects add-iam-policy-binding $PROJECT_ID \
  --member="serviceAccount:$SA" \
  --role="roles/aiplatform.user"

# Grant Firestore access (if using)
gcloud projects add-iam-policy-binding $PROJECT_ID \
  --member="serviceAccount:$SA" \
  --role="roles/datastore.user"
```

---

## Genkit Developer UI (local debugging)

Genkit ships a visual flow inspector:

```bash
cd analyzer
npm run genkit:ui
# Opens at http://localhost:4000
# You can run flows, inspect inputs/outputs, and trace agent steps interactively
```

---

## Troubleshooting

| Error | Fix |
|---|---|
| `Could not load the default credentials` | Run `gcloud auth application-default login` |
| `Quota exceeded` | Check Vertex AI quotas at console.cloud.google.com → APIs → Vertex AI |
| `Permission denied on aiplatform` | Add `roles/aiplatform.user` to your account or service account |
| `Billing not enabled` | Link a billing account in Step 1 |
| `FIRESTORE_PROJECT_ID not set` | Set `FIREBASE_PROJECT_ID` in `.env` or set `ENABLE_FIRESTORE=false` |
