import { ai } from "../ai.js";
import { PlannerInputSchema, FullItinerarySchema, FullItinerary } from "../schemas.js";
import { destinationExpertFlow } from "../agents/destinationExpert.js";
import { activityPlannerFlow } from "../agents/activityPlanner.js";
import { budgetAdvisorFlow } from "../agents/budgetAdvisor.js";

// ── Orchestrator ──────────────────────────────────────────────────────────────
//
//   [Input] ──► DestinationExpert ──┬──► ActivityPlanner ──┬──► Synthesizer ──► [Output]
//                                   └──► BudgetAdvisor ─────┘
//
// ActivityPlanner and BudgetAdvisor run in parallel once destination research is done.

export const planVacationFlow = ai.defineFlow(
  {
    name: "planVacation",
    inputSchema: PlannerInputSchema,
    outputSchema: FullItinerarySchema,
  },
  async (input): Promise<FullItinerary> => {
    console.log("\n[1/4] Agent: Destination Expert — researching destination...");
    const destinationInfo = await destinationExpertFlow(input);

    console.log("[2/4] Agents: Activity Planner + Budget Advisor — running in parallel...");
    const [activityPlan, budgetBreakdown] = await Promise.all([
      activityPlannerFlow({ plannerInput: input, destinationInfo }),
      budgetAdvisorFlow({ plannerInput: input, destinationInfo }),
    ]);

    console.log("[4/4] Synthesizer — writing trip summary...");
    const endDate = new Date(input.startDate);
    endDate.setDate(endDate.getDate() + input.durationDays - 1);
    const travelDates = `${input.startDate} → ${endDate.toISOString().slice(0, 10)}`;

    const { text: travelSummary } = await ai.generate({
      system: "You are an enthusiastic travel writer. Write with warmth and concision.",
      prompt: `Write exactly 3 sentences summarising this vacation plan. Make it exciting enough to share with friends.

Destination: ${input.destination}
Dates: ${travelDates} (${input.durationDays} days)
Budget: ${input.budget}
Top highlights: ${destinationInfo.topHighlights.slice(0, 3).join(", ")}
Day themes: ${activityPlan.days.map((d) => d.theme).join(" → ")}
Estimated total cost: $${budgetBreakdown.estimatedTotalUsd.low}–$${budgetBreakdown.estimatedTotalUsd.high} USD`,
    });

    return {
      destination: input.destination,
      travelDates,
      destinationInfo,
      activityPlan,
      budgetBreakdown,
      travelSummary,
    };
  }
);
