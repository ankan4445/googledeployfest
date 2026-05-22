Deploy a Node.js/TypeScript package in this repo to Google Cloud Run.

Supports two modes:
- **app** — full containerized service with multiple routes, suited for multi-agent pipelines and APIs
- **function** — single-purpose HTTP handler with one endpoint, minimal boilerplate

## Parsing `$ARGUMENTS`

Parse `$ARGUMENTS` as: `<PACKAGE_DIR> <GCP_PROJECT_ID> [REGION] [--mode app|function]`

- `PACKAGE_DIR` — relative path to the package (e.g. `examples/vacation-planner`, `analyzer`, `backend`)
- `GCP_PROJECT_ID` — GCP project to deploy into
- `REGION` — defaults to `us-central1`
- `--mode` — defaults to `app`

If any required argument is missing, ask the user before proceeding:
1. Which package directory to deploy?
2. GCP project ID?
3. Region? (default: `us-central1`)
4. Mode — **app** (multi-route API server) or **function** (single HTTP handler)?

---

## Pre-flight checks

Run these before generating any scaffolding:

1. **`<PACKAGE_DIR>/package.json` exists** — confirms this is a valid package.
2. **`<PACKAGE_DIR>/node_modules` exists** — if not, run `npm install` inside `<PACKAGE_DIR>`.
3. **Docker is running** — `docker info` should succeed.
4. **gcloud is authenticated** — `gcloud auth print-identity-token` should succeed; if not, tell the user to run `gcloud auth login`.
5. **Required APIs are enabled:**
   ```bash
   gcloud services enable run.googleapis.com containerregistry.googleapis.com secretmanager.googleapis.com \
     --project=$PROJECT_ID
   ```
6. **Billing is active** — if the user hasn't confirmed, remind them to check console.cloud.google.com → Billing before proceeding.

---

## Mode: `app`

Use for services with multiple endpoints, stateful flows, or multi-agent pipelines (e.g. the vacation-planner, analyzer, backend).

### Scaffold: `<PACKAGE_DIR>/src/server.ts` (create if missing)

Inspect the package's existing flows/entry points. Find the main exported flow function (e.g. `planVacationFlow`, `analyzeHackathonFlow`) and wire it to `POST /<resource-name>`. Use the package name from `package.json` to derive the resource name.

```typescript
import "dotenv/config";
import http from "node:http";
import { <mainFlowFunction> } from "./<path-to-flow>.js";

const PORT = parseInt(process.env.PORT || "8080", 10);

const server = http.createServer(async (req, res) => {
  if (req.method === "GET" && req.url === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ status: "ok" }));
    return;
  }
  if (req.method !== "POST" || req.url !== "/<resource-name>") {
    res.writeHead(404);
    res.end("Not found");
    return;
  }
  let body = "";
  req.on("data", (chunk) => (body += chunk));
  req.on("end", async () => {
    try {
      const payload = JSON.parse(body);
      const result = await <mainFlowFunction>(payload);
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify(result, null, 2));
    } catch (err) {
      console.error(err);
      res.writeHead(500, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: String(err) }));
    }
  });
});

server.listen(PORT, () => console.log(`<ServiceName> on port ${PORT}`));
```

Add `"serve": "node dist/server.js"` to `package.json` scripts if missing.

### Scaffold: `<PACKAGE_DIR>/Dockerfile` (create if missing)

```dockerfile
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-alpine
WORKDIR /app
COPY --from=build /app/dist ./dist
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/package.json .
ENV NODE_ENV=production
EXPOSE 8080
CMD ["node", "dist/server.js"]
```

---

## Mode: `function`

Use for a single-purpose HTTP handler — one input shape, one output shape, no routing needed. Generates a minimal wrapper with no dependency on a flow framework.

### Scaffold: `<PACKAGE_DIR>/src/server.ts` (create if missing)

Inspect the package's main export and wrap it as a single HTTP handler on `POST /`:

```typescript
import "dotenv/config";
import http from "node:http";
import { <mainFunction> } from "./<path>.js";

const PORT = parseInt(process.env.PORT || "8080", 10);

http.createServer(async (req, res) => {
  if (req.method === "GET" && (req.url === "/" || req.url === "/health")) {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ status: "ok" }));
    return;
  }
  if (req.method !== "POST") {
    res.writeHead(405);
    res.end("Method Not Allowed");
    return;
  }
  let body = "";
  req.on("data", (chunk) => (body += chunk));
  req.on("end", async () => {
    try {
      const input = JSON.parse(body);
      const output = await <mainFunction>(input);
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify(output));
    } catch (err) {
      console.error(err);
      res.writeHead(500, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: String(err) }));
    }
  });
}).listen(PORT, () => console.log(`Function ready on port ${PORT}`));
```

Add `"serve": "node dist/server.js"` to `package.json` scripts if missing.

### Scaffold: `<PACKAGE_DIR>/Dockerfile` (create if missing)

Same as app mode — the runtime difference is in the server logic, not the container.

---

## Shared: `.dockerignore` (create if missing in `<PACKAGE_DIR>`)

```
node_modules
.env
src/
*.ts
tsconfig.json
```

---

## Deploy steps

Run sequentially, substituting `$PACKAGE_DIR`, `$SERVICE_NAME` (derived from package name, lowercase, hyphens), `$PROJECT_ID`, and `$REGION`:

```bash
# 1. Build TypeScript
cd $PACKAGE_DIR && npm run build

# 2. Store any secrets in Secret Manager
#    For each env var that looks like an API key (ends in _KEY, _SECRET, _TOKEN):
#    Read the value from <PACKAGE_DIR>/.env and upsert it as a secret.
#    Example for GOOGLE_GENAI_API_KEY:
echo -n "$GOOGLE_GENAI_API_KEY" | \
  gcloud secrets create google-genai-api-key --data-file=- --project=$PROJECT_ID 2>/dev/null || \
  echo -n "$GOOGLE_GENAI_API_KEY" | \
  gcloud secrets versions add google-genai-api-key --data-file=- --project=$PROJECT_ID

# 3. Build Docker image (run from repo root)
docker build -t gcr.io/$PROJECT_ID/$SERVICE_NAME:latest $PACKAGE_DIR

# 4. Push image
docker push gcr.io/$PROJECT_ID/$SERVICE_NAME:latest

# 5. Deploy to Cloud Run
gcloud run deploy $SERVICE_NAME \
  --image=gcr.io/$PROJECT_ID/$SERVICE_NAME:latest \
  --region=$REGION \
  --platform=managed \
  --allow-unauthenticated \
  --set-secrets=GOOGLE_GENAI_API_KEY=google-genai-api-key:latest \
  --project=$PROJECT_ID
```

For non-sensitive env vars (e.g. `PORT`, `NODE_ENV`), use `--set-env-vars` instead of `--set-secrets`.

---

## After deploy

1. Get the service URL:
   ```bash
   gcloud run services describe $SERVICE_NAME \
     --region=$REGION --project=$PROJECT_ID \
     --format="value(status.url)"
   ```

2. Smoke-test (adapt body to the service's input schema):
   ```bash
   curl -X POST "$SERVICE_URL/<endpoint>" \
     -H "Content-Type: application/json" \
     -d '<minimal valid payload>'
   ```

3. Report the live URL and a ready-to-use example `curl` command to the user.

---

## Troubleshooting

| Error | Fix |
|---|---|
| `denied: Access denied` pushing image | `gcloud auth configure-docker` |
| `PERMISSION_DENIED` on secret at runtime | Grant `roles/secretmanager.secretAccessor` to the Cloud Run service account |
| Container exits immediately | `gcloud run services logs read $SERVICE_NAME --region=$REGION --project=$PROJECT_ID` |
| Secret not found in container | `gcloud secrets list --project=$PROJECT_ID` |
| Billing not enabled | Enable at console.cloud.google.com → Billing |
| `tsconfig` not emitting `server.js` | Ensure `server.ts` is under `include` in `tsconfig.json` and `outDir` is set to `dist/` |
