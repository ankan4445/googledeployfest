// Embedded hackathon metadata — update if the event page changes
export const HACKATHON_CONTEXT = `
HACKATHON: DeployFest 2026
DATE: May 23, 2026 — single-day buildathon
VENUE: Deutsche Bank, Electronic City Phase I, Bengaluru
BUILD WINDOW: 7 hours (9:45 AM – 4:45 PM IST)
DEMO FORMAT: 3-minute presentation + 1-minute Q&A per team
TEAM SIZE: 4 members
PRIZE: Top 3 teams — ₹1 lakh + $300 USD GCP credits

THEME (official hint): Generative AI · Vertex AI · Agentic Workflows

JUDGING PANEL: Engineers from Google, ClickHouse, and Walmart

HARD RULES:
- All solutions must be deployed on Google Cloud
- At least one GCP service must be central to the project
- No pre-built features; all code written on-site

TEAM PREFERENCES & CONSTRAINTS:
- Language: Node.js / TypeScript
- AI: Vertex AI (Gemini models via Genkit)
- Agent framework: Google Genkit (preferred over Python ADK)
- Architecture: Multi-agent preferred
- Deployment: Cloud Run
- Storage: Firebase / Firestore allowed
- Build time per member: ~7 hours (4 members = ~28 person-hours total)
`.trim();

export const JUDGING_WEIGHTS = `
Likely judging criteria based on panel background:
1. Technical depth — novel use of Vertex AI / Gemini features (function calling, grounding, embeddings)
2. Agentic design — clear multi-step reasoning, not just a wrapper around an LLM
3. GCP integration — breadth and appropriateness of GCP services used
4. Demo polish — working live demo with a clear problem→solution narrative
5. Real-world impact — solves a genuine pain point, not a toy problem
6. Code quality — clean architecture, not a hacked-together prototype
`.trim();
