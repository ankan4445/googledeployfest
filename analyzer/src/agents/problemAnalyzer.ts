import { z } from "genkit";
import { ai } from "../ai.js";
import { ProblemAnalysisSchema, AnalyzerInputSchema } from "../schemas.js";
import { HACKATHON_CONTEXT, JUDGING_WEIGHTS } from "../hackathonContext.js";

export const problemAnalyzerFlow = ai.defineFlow(
  {
    name: "problemAnalyzer",
    inputSchema: AnalyzerInputSchema,
    outputSchema: ProblemAnalysisSchema,
  },
  async (input) => {
    const { output } = await ai.generate({
      system: `You are a senior software architect and hackathon strategist.
Your job is to deeply analyze a hackathon problem statement and extract structured insights.
Think like a judge: what are they really testing for?

${HACKATHON_CONTEXT}

${JUDGING_WEIGHTS}`,
      prompt: `Analyze the following problem statement for the DeployFest 2026 hackathon.
Team size: ${input.teamSize} | Build time: ${input.buildHours} hours

PROBLEM STATEMENT:
${input.problemStatement}

Extract:
- A crisp one-liner summary
- The domain this falls into
- The core objective
- All explicit and implied requirements
- Implied constraints (e.g. scale, latency, data sensitivity)
- Measurable success metrics the judges will use
- Honest complexity rating`,
      output: { schema: ProblemAnalysisSchema },
    });

    if (!output) throw new Error("problemAnalyzer returned no output");
    return output;
  }
);
