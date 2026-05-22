# Credentials & Keys Guide

This project uses **Google Application Default Credentials (ADC)** for everything — no manually managed API keys for local development. This guide covers every credential this project needs, where it comes from, and where it goes.

---

## TL;DR checklist

```bash
# 1. Install gcloud CLI → https://cloud.google.com/sdk/docs/install

# 2. Login & set ADC
gcloud auth login
gcloud auth application-default login

# 3. Set your project
gcloud config set project YOUR_PROJECT_ID

# 4. Enable APIs
gcloud services enable \
  aiplatform.googleapis.com \
  run.googleapis.com \
  cloudbuild.googleapis.com \
  firestore.googleapis.com

# 5. Copy env files
cp backend/.env.example   backend/.env
cp frontend/.env.example  frontend/.env.local
cp analyzer/.env.example  analyzer/.env
# → Fill in GCP_PROJECT_ID in each file
```

That's all that's needed for local development. Everything below explains why and what to do for deployment.

---

## 1. GCP Project ID

**What it is:** The unique identifier for your Google Cloud project (e.g. `deployfest-2026`).

**How to get it:**
```bash
# List your existing projects
gcloud projects list

# Or create a new one
gcloud projects create deployfest-2026 --name="DeployFest 2026"
gcloud config set project deployfest-2026
```

**Where it goes:**

| File | Variable |
|---|---|
| `backend/.env` | `GCP_PROJECT_ID` |
| `analyzer/.env` | `GCP_PROJECT_ID` |
| `infra/deploy.sh` | passed as `$1` argument |

---

## 2. Application Default Credentials (ADC) — local dev

**What it is:** A credential file stored on your machine that all Google SDKs pick up automatically. No API key, no service account JSON file to manage.

**How to set it up:**
```bash
gcloud auth application-default login
# Opens a browser → log in with your Google account → done
```

**Verification:**
```bash
gcloud auth application-default print-access-token
# Should print a long token string, not an error
```

**Where the SDKs look for it:** `~/.config/gcloud/application_default_credentials.json` (set automatically). You never reference this path in code.

**Affects:** `backend/` (`@google-cloud/vertexai`), `analyzer/` (`@genkit-ai/vertexai`), `analyzer/` Firestore client.

---

## 3. Vertex AI — no extra key needed

Vertex AI uses ADC. Once step 2 is done and the API is enabled, it works.

**Enable the API:**
```bash
gcloud services enable aiplatform.googleapis.com
```

**Quota check** — Gemini 1.5 Pro has per-minute token limits on free tier. On hackathon day, verify your quota at:
`console.cloud.google.com → APIs & Services → Vertex AI API → Quotas`

Recommended: request a quota increase for `Generate content requests per minute` to at least 60 before the event.

---

## 4. Firebase / Firestore (optional)

Only needed if `ENABLE_FIRESTORE=true` in `analyzer/.env`.

**Step 1 — Create the Firestore database:**
```bash
gcloud firestore databases create --location=asia-south1
```

**Step 2 — Set env var:**
```env
# analyzer/.env
ENABLE_FIRESTORE=true
FIREBASE_PROJECT_ID=deployfest-2026   # usually same as GCP_PROJECT_ID
```

**No separate Firebase service account key is needed for local dev** — ADC covers Firestore too.

For the Firebase Console UI (optional, to browse saved analyses):
1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Click **Add project** → select your existing GCP project
3. Skip Analytics → **Continue**

---

## 5. Cloud Run deployment credentials

For `./infra/deploy.sh` or `cloudbuild.yaml`, the deploying identity needs IAM roles.

**If deploying from your local machine:**
```bash
# Your gcloud user account needs these roles:
gcloud projects add-iam-policy-binding YOUR_PROJECT_ID \
  --member="user:YOUR_EMAIL@gmail.com" \
  --role="roles/run.admin"

gcloud projects add-iam-policy-binding YOUR_PROJECT_ID \
  --member="user:YOUR_EMAIL@gmail.com" \
  --role="roles/storage.admin"

# Authorize Docker to push to GCR
gcloud auth configure-docker
```

**If deploying via Cloud Build (`cloudbuild.yaml`):**
```bash
# Get the Cloud Build service account
PROJECT_NUMBER=$(gcloud projects describe YOUR_PROJECT_ID --format='value(projectNumber)')
CB_SA="${PROJECT_NUMBER}@cloudbuild.gserviceaccount.com"

# Grant it the roles it needs
gcloud projects add-iam-policy-binding YOUR_PROJECT_ID --member="serviceAccount:$CB_SA" --role="roles/run.admin"
gcloud projects add-iam-policy-binding YOUR_PROJECT_ID --member="serviceAccount:$CB_SA" --role="roles/storage.admin"
gcloud projects add-iam-policy-binding YOUR_PROJECT_ID --member="serviceAccount:$CB_SA" --role="roles/iam.serviceAccountUser"
```

---

## 6. Cloud Run runtime permissions

The containers running on Cloud Run need to call Vertex AI and Firestore. Cloud Run uses the **Compute Engine default service account** by default.

```bash
PROJECT_NUMBER=$(gcloud projects describe YOUR_PROJECT_ID --format='value(projectNumber)')
RUNTIME_SA="${PROJECT_NUMBER}-compute@developer.gserviceaccount.com"

# Vertex AI access (backend + analyzer)
gcloud projects add-iam-policy-binding YOUR_PROJECT_ID \
  --member="serviceAccount:$RUNTIME_SA" \
  --role="roles/aiplatform.user"

# Firestore access (analyzer, if ENABLE_FIRESTORE=true)
gcloud projects add-iam-policy-binding YOUR_PROJECT_ID \
  --member="serviceAccount:$RUNTIME_SA" \
  --role="roles/datastore.user"
```

> No credential file or env var needed — Cloud Run injects ADC automatically for its service account.

---

## 7. Billing

Vertex AI and Cloud Run require billing to be enabled.

```bash
# List billing accounts
gcloud billing accounts list

# Link to project
gcloud billing projects link YOUR_PROJECT_ID \
  --billing-account=XXXXXX-XXXXXX-XXXXXX
```

**Estimated cost for the hackathon day (7 hours, ~4 people):**

| Service | Usage | Estimate |
|---|---|---|
| Vertex AI (Gemini 1.5 Pro) | ~200 requests × ~2k tokens | < $2 |
| Cloud Run | 2 services, light traffic | < $0.50 |
| Firestore | < 10k reads/writes | Free tier |
| Cloud Build | 2–3 builds | Free tier (120 min/day) |

**Total: well under $5.** The $300 GCP credits given to all shortlisted participants cover this completely.

---

## Summary table

| Credential | Needed for | How to get | Local | Cloud Run |
|---|---|---|---|---|
| ADC (`gcloud auth application-default login`) | Vertex AI, Firestore | gcloud CLI | ✅ required | Auto-injected |
| `GCP_PROJECT_ID` env var | All packages | gcloud projects list | ✅ in `.env` | Set via `--set-env-vars` |
| `FIREBASE_PROJECT_ID` env var | Firestore only | Same as project ID | Optional | Optional |
| Docker + GCR auth (`gcloud auth configure-docker`) | Deploy only | gcloud CLI | ✅ once | Not needed |
| Cloud Build SA IAM roles | CI/CD deploy | IAM commands above | N/A | ✅ one-time |
| Cloud Run SA IAM roles | Runtime API calls | IAM commands above | N/A | ✅ one-time |
