import { z } from "genkit";
import { ai } from "../ai.js";
import { ImplementationPlanSchema, ProblemAnalysisSchema, TechRecommendationSchema } from "../schemas.js";
import { HACKATHON_CONTEXT } from "../hackathonContext.js";

const PlannerInputSchema = z.object({
  problemAnalysis: ProblemAnalysisSchema,
  techRecommendation: TechRecommendationSchema,
  buildHours: z.number(),
  teamSize: z.number(),
});

export const plannerFlow = ai.defineFlow(
  {
    name: "planner",
    inputSchema: PlannerInputSchema,
    outputSchema: ImplementationPlanSchema,
  },
  async (input) => {
    const { output } = await ai.generate({
      system: `You are an engineering lead who has won multiple hackathons.
You create ruthlessly prioritised, time-boxed implementation plans.
You know that a polished demo of 3 features beats a broken demo of 10.

${HACKATHON_CONTEXT}`,

      prompt: `Create a concrete implementation plan for a ${input.buildHours}-hour hackathon with ${input.teamSize} engineers.

PROBLEM ANALYSIS:
${JSON.stringify(input.problemAnalysis, null, 2)}

TECH STACK CHOSEN:
${JSON.stringify(input.techRecommendation, null, 2)}

Produce:
1. FEATURES — classify as must-have / should-have / nice-to-have with time estimates.
   Total must-have time must fit in ${Math.round(input.buildHours * 0.7)} hours (leave buffer for deploy + demo prep).

2. PHASES — break the ${input.buildHours} hours into 4–5 phases with:
   - Exact time blocks (start from 09:45)
   - Concrete tasks per phase
   - A visible milestone ("X is working and demoed internally")
   - Which team members own it (role-based: e.g. "Frontend", "Backend", "AI/ML", "DevOps")

3. DEMO SCRIPT — a tight 3-minute narrative:
   - Attention-grabbing hook (10 sec)
   - Problem framing (30 sec)
   - Live demo walkthrough steps
   - Technical highlight (what GCP/AI feature to show off)
   - Closing impact statement (15 sec)`,
      output: { schema: ImplementationPlanSchema },
    });

    if (!output) throw new Error("planner returned no output");
    return output;
  }
);
