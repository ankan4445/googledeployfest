import { z } from "genkit";
import { ai } from "../ai.js";
import { AnalyzerInputSchema, FullAnalysisSchema, FullAnalysis } from "../schemas.js";
import { problemAnalyzerFlow } from "../agents/problemAnalyzer.js";
import { techAdvisorFlow } from "../agents/techAdvisor.js";
import { plannerFlow } from "../agents/planner.js";
import { riskAssessorFlow } from "../agents/riskAssessor.js";
import { gemini15Pro } from "@genkit-ai/vertexai";

// ── Orchestrator ─────────────────────────────────────────────────────────────
//
// Agent pipeline:
//
//   [Input] ──► ProblemAnalyzer ──┬──► TechAdvisor ──► Planner ──┬──► Synthesizer ──► [Output]
//                                 └──► RiskAssessor ──────────────┘
//
// TechAdvisor and RiskAssessor run in parallel after problem analysis.
// Planner waits for TechAdvisor output; RiskAssessor runs concurrently.

export const analyzeHackathonFlow = ai.defineFlow(
  {
    name: "analyzeHackathon",
    inputSchema: AnalyzerInputSchema,
    outputSchema: FullAnalysisSchema,
  },
  async (input): Promise<FullAnalysis> => {
    console.log("\n[1/5] Agent: Problem Analyzer — extracting requirements...");
    const problemAnalysis = await problemAnalyzerFlow(input);

    console.log("[2/5] Agents: Tech Advisor + Risk Assessor — running in parallel...");
    const [techRecommendation, riskAssessment] = await Promise.all([
      techAdvisorFlow(problemAnalysis),
      riskAssessorFlow({
        problemAnalysis,
        techRecommendation: {
          // Provide preliminary tech context for risk agent while tech advisor runs
          primaryModel: "gemini-1.5-pro",
          architecture: "multi-agent",
          gcpServices: [],
          useFirebase: false,
          agentDesign: [],
          alternativeApproach: "",
        },
        buildHours: input.buildHours,
      }),
    ]);

    console.log("[4/5] Agent: Planner — building hour-by-hour plan...");
    const implementationPlan = await plannerFlow({
      problemAnalysis,
      techRecommendation,
      buildHours: input.buildHours,
      teamSize: input.teamSize,
    });

    console.log("[5/5] Synthesizer — generating winning angle...");
    const { text: winningAngle } = await ai.generate({
      model: gemini15Pro,
      system: "You are a hackathon judge from Google. Be direct and specific.",
      prompt: `Given this full project plan, write ONE paragraph (max 100 words) describing the single most powerful differentiator — the thing that will make this project stand out from the other teams and win.

Problem: ${problemAnalysis.oneLiner}
Architecture: ${techRecommendation.architecture} with ${techRecommendation.agentDesign.map((a) => a.agentName).join(", ")}
Key GCP services: ${techRecommendation.gcpServices.filter((s) => s.required).map((s) => s.service).join(", ")}

Focus on what will wow a Google engineer judge in 3 minutes.`,
    });

    return {
      problemAnalysis,
      techRecommendation,
      implementationPlan,
      riskAssessment,
      winningAngle,
    };
  }
);
