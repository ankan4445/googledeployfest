# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repo is

DeployFest 2026 hackathon project — a multi-agent AI system built on Google Genkit + Vertex AI (Gemini), deployed to Google Cloud Run. The repo has three independent Node.js/TypeScript packages: a REST backend, a Next.js frontend, and a CLI analyzer tool.

## Commands

Each package is independent. Run commands from within the package directory.

### Backend (`backend/`)
```bash
npm run dev          # tsx watch — hot reload
npm run build        # tsc → dist/
npm run start        # node dist/index.js (production)
npm run typecheck    # type-check without emitting
```

### Frontend (`frontend/`)
```bash
npm run dev          # next dev on :3000
npm run build        # next build (standalone output)
npm run start        # next start (production)
npm run lint         # next lint
npm run typecheck    # tsc --noEmit
```

### Analyzer (`analyzer/`)
```bash
npm run analyze                        # interactive CLI (prompts for problem statement)
npm run analyze -- "problem text"      # inline problem statement
npm run genkit:ui                      # Genkit visual debugger at localhost:4000
npm run dev                            # tsx watch on src/index.ts
npm run typecheck                      # tsc --noEmit
```

### Deploy
```bash
./infra/deploy.sh <GCP_PROJECT_ID> [REGION]   # builds, pushes, deploys backend + frontend to Cloud Run
```

## Architecture

### Big picture

```
analyzer/          ← Genkit multi-agent CLI (problem → implementation plan)
backend/           ← Express API, hosts the Vertex AI agentic loop
frontend/          ← Next.js chat UI, proxies to backend via /api/chat
infra/             ← cloudbuild.yaml + deploy.sh for Cloud Run
.claude/commands/  ← /analyzer custom slash command
```

### Backend agentic loop (`backend/src/agent/`)

The agent runs a tool-calling loop using `@google-cloud/vertexai` directly (not Genkit):

- `agent.ts` — orchestrates the loop: calls Gemini → checks for `functionCall` parts → executes tools in parallel → feeds results back → repeats up to 5 iterations
- `tools.ts` — defines `TOOL_DECLARATIONS` (Vertex AI `FunctionDeclaration[]`) and `toolHandlers` (stub implementations to swap on hackathon day)
- `prompts.ts` — `SYSTEM_PROMPT` constant, the first thing to update when the problem statement is revealed

**To adapt for the hackathon problem:** update `prompts.ts` with a domain-specific system prompt, then replace the stub handlers in `tools.ts` with real logic.

### Analyzer multi-agent pipeline (`analyzer/src/`)

Uses **Google Genkit** (`genkit` + `@genkit-ai/vertexai`) with four `ai.defineFlow` agents:

```
problemAnalyzer → [techAdvisor ‖ riskAssessor] → planner → synthesizer (inline generate)
```

- `ai.ts` — single shared `genkit` instance with the Vertex AI plugin; all agents import from here
- `schemas.ts` — all Zod schemas for inter-agent inputs/outputs (`FullAnalysisSchema` is the final output)
- `hackathonContext.ts` — embedded event metadata and judging criteria injected into every agent's system prompt
- `flows/analyzeFlow.ts` — orchestrator that runs the pipeline and merges outputs
- `server.ts` — thin HTTP wrapper (`POST /analyze`) for Cloud Run deployment

### Frontend (`frontend/`)

Standard Next.js App Router. The only non-trivial wiring:
- `app/api/chat/route.ts` — server-side proxy to `BACKEND_URL`; keeps the backend URL off the client
- `components/ChatInterface.tsx` — manages message state, calls `/api/chat`, handles loading
- `components/MessageBubble.tsx` — renders tool call steps (type `tool_call` / `tool_result`) as yellow indicators above the response bubble

### Environment variables

| Package | Key variables |
|---|---|
| `backend/` | `GCP_PROJECT_ID`, `GCP_LOCATION`, `GEMINI_MODEL`, `PORT` |
| `frontend/` | `BACKEND_URL`, `NEXT_PUBLIC_APP_TITLE` |
| `analyzer/` | `GCP_PROJECT_ID`, `GCP_LOCATION`, `ENABLE_FIRESTORE`, `FIREBASE_PROJECT_ID` |

Copy `.env.example` → `.env` (backend/analyzer) or `.env.local` (frontend) in each package.

### Authentication

All packages use **Application Default Credentials** — no API keys. Before running locally:
```bash
gcloud auth application-default login
```

Full GCP project setup, API enablement, and IAM steps are in `analyzer/SETUP.md`.

## Custom slash command

`/analyzer [problem statement]` — runs the Genkit multi-agent pipeline against a problem statement and summarises the output. Defined in `.claude/commands/analyzer.md`.
