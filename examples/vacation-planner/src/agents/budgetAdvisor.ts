import { z } from "genkit";
import { ai } from "../ai.js";
import { PlannerInputSchema, DestinationInfoSchema, BudgetBreakdownSchema } from "../schemas.js";

const BudgetAdvisorInputSchema = z.object({
  plannerInput: PlannerInputSchema,
  destinationInfo: DestinationInfoSchema,
});

export const budgetAdvisorFlow = ai.defineFlow(
  {
    name: "budgetAdvisor",
    inputSchema: BudgetAdvisorInputSchema,
    outputSchema: BudgetBreakdownSchema,
  },
  async ({ plannerInput, destinationInfo }) => {
    const { output } = await ai.generate({
      system: `You are a seasoned budget travel expert who gives honest, realistic cost estimates.
Use current typical price ranges for the destination. Distinguish clearly between budget,
mid-range, and luxury spending. Give actionable money-saving tips that actually make a difference.`,
      prompt: `Provide a detailed budget breakdown for this trip.

Destination: ${plannerInput.destination}
Duration: ${plannerInput.durationDays} days
Travellers: ${plannerInput.travelersCount}
Budget tier: ${plannerInput.budget}
Interests: ${plannerInput.interests.join(", ")}
Special requirements: ${plannerInput.specialRequirements || "none"}

Safety context: ${destinationInfo.safetyNotes}

Break down costs by category (accommodation, food, transport, activities, misc).
Include per-day estimates in USD, local currency code, tipping culture, and payment method advice.
Give at least 5 practical money-saving tips for the ${plannerInput.budget} tier.`,
      output: { schema: BudgetBreakdownSchema },
    });
    return output!;
  }
);
