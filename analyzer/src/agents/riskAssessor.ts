import { z } from "genkit";
import { ai } from "../ai.js";
import { RiskAssessmentSchema, ProblemAnalysisSchema, TechRecommendationSchema } from "../schemas.js";
import { HACKATHON_CONTEXT } from "../hackathonContext.js";

const RiskInputSchema = z.object({
  problemAnalysis: ProblemAnalysisSchema,
  techRecommendation: TechRecommendationSchema,
  buildHours: z.number(),
});

export const riskAssessorFlow = ai.defineFlow(
  {
    name: "riskAssessor",
    inputSchema: RiskInputSchema,
    outputSchema: RiskAssessmentSchema,
  },
  async (input) => {
    const { output } = await ai.generate({
      system: `You are a pragmatic senior engineer who has seen many hackathon projects fail at demo time.
You identify the most likely failure modes and provide concrete mitigation plans.
Be honest and direct — sugar-coating risks wastes the team's time.

${HACKATHON_CONTEXT}`,

      prompt: `Assess the risks for this hackathon project.

PROBLEM ANALYSIS:
${JSON.stringify(input.problemAnalysis, null, 2)}

CHOSEN TECH STACK:
${JSON.stringify(input.techRecommendation, null, 2)}

BUILD TIME: ${input.buildHours} hours

Identify risks across these categories:
- Technical: API quota limits, cold start latency, complex integrations
- Time: tasks that tend to take 3x longer than expected, scope creep
- Demo: things that look broken on stage (latency, empty states, auth flows)
- GCP: deployment failures, IAM permission issues, billing/quota surprises
- Team: coordination bottlenecks, integration conflicts

For each risk provide:
- Likelihood and impact rating
- Concrete mitigation (what to do before the problem occurs)
- Fallback (what to do if it happens anyway)

Also identify the critical path — the minimal set of tasks that MUST work for a viable demo.
Finish with time-buffer advice specific to this stack.`,
      output: { schema: RiskAssessmentSchema },
    });

    if (!output) throw new Error("riskAssessor returned no output");
    return output;
  }
);
