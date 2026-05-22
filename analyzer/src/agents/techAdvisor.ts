import { z } from "genkit";
import { ai } from "../ai.js";
import { TechRecommendationSchema, ProblemAnalysisSchema } from "../schemas.js";
import { HACKATHON_CONTEXT } from "../hackathonContext.js";

export const techAdvisorFlow = ai.defineFlow(
  {
    name: "techAdvisor",
    inputSchema: ProblemAnalysisSchema,
    outputSchema: TechRecommendationSchema,
  },
  async (problemAnalysis) => {
    const { output } = await ai.generate({
      system: `You are a Google Cloud architect specialising in AI/ML workloads.
You recommend the optimal GCP stack for hackathon projects — balancing impact, speed-to-build, and judge impressiveness.

${HACKATHON_CONTEXT}

AVAILABLE GCP SERVICES (fast to wire up):
- Vertex AI: Gemini 1.5 Pro / Flash, Gemini 2.0 Flash, Embeddings, Grounding with Google Search
- Cloud Run: serverless containers, ~5 min to deploy
- Firebase / Firestore: realtime DB, auth, hosting — zero infra overhead
- Cloud Storage: file/blob storage
- BigQuery: analytics (only if genuinely needed — slow to wire)
- Vertex AI Search: RAG over custom documents (15 min to set up)
- Secret Manager: secure env vars

AGENT FRAMEWORK: Google Genkit (Node.js/TypeScript) — preferred.
Genkit supports: defineFlow, defineTool, multi-agent via tool-calling, streaming, Firestore state.`,

      prompt: `Given this problem analysis, recommend the optimal tech stack for a 7-hour hackathon build:

PROBLEM ANALYSIS:
${JSON.stringify(problemAnalysis, null, 2)}

Decide:
1. Best Gemini model variant (Pro for complex reasoning, Flash for speed/cost)
2. Single-agent vs multi-agent — justify with the problem's complexity
3. Which GCP services are genuinely needed (don't over-engineer)
4. Whether Firebase adds real value here
5. Design the agent(s): name, responsibility, tools each needs
6. A simpler fallback architecture if the team runs out of time`,
      output: { schema: TechRecommendationSchema },
    });

    if (!output) throw new Error("techAdvisor returned no output");
    return output;
  }
);
