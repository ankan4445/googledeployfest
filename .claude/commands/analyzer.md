Run the DeployFest multi-agent hackathon analyzer against a problem statement.

The analyzer lives in `analyzer/` and uses Google Genkit + Vertex AI (4 agents: Problem Analyzer → Tech Advisor + Risk Assessor in parallel → Planner → Synthesizer).

## Instructions

**If `$ARGUMENTS` is non-empty**, use it directly as the problem statement.
**If `$ARGUMENTS` is empty**, ask the user to paste the problem statement before proceeding.

### Step 0 — Understand the codebase architecture
Before doing anything else, read the following files to build context on the existing scaffold:
1. `CLAUDE.md` — overall architecture, package responsibilities, and key adaptation points
2. `analyzer/src/schemas.ts` — the Zod schemas that define every agent's input/output contract
3. `analyzer/src/hackathonContext.ts` — the embedded hackathon criteria and judging weights used in agent prompts
4. `backend/src/agent/tools.ts` — the stub tool handlers that will need to be replaced based on the problem
5. `backend/src/agent/prompts.ts` — the system prompt that drives the backend agent

Use this understanding to inform the post-run summary — specifically to recommend *which files* need to change and *how*, given the problem statement.

### Pre-flight check
Before running, verify:
1. `analyzer/.env` exists. If not, copy `analyzer/.env.example` to `analyzer/.env` and tell the user to fill in `GCP_PROJECT_ID` before continuing.
2. `analyzer/node_modules` exists. If not, run `npm install` inside `analyzer/`.

### Run the analyzer
Execute the following from the repo root:

```bash
cd analyzer && npm run analyze -- "$ARGUMENTS"
```

Stream the output to the user as it runs (the CLI prints live agent progress and a full color-coded report).

### After the run
Once complete, summarise the key outputs in this order:
1. **Problem one-liner** and complexity rating
2. **Recommended architecture** (agent design + required GCP services)
3. **Top 3 must-have features** with time estimates
4. **Critical path** (tasks that must work for the demo)
5. **Winning angle** paragraph

If the run fails, check for these common issues and guide the user:
- Missing ADC credentials → `gcloud auth application-default login`
- Vertex AI API not enabled → `gcloud services enable aiplatform.googleapis.com`
- Missing `GCP_PROJECT_ID` in `.env`

Full setup instructions are in `analyzer/SETUP.md`.
