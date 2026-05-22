import "dotenv/config";
import * as readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { planVacationFlow } from "./flows/itineraryFlow.js";
import { MOCK_ITINERARY } from "./mock.js";
import type { FullItinerary, DayPlan } from "./schemas.js";

// ── ANSI colours ──────────────────────────────────────────────────────────────

const C = {
  reset: "\x1b[0m",
  bold: "\x1b[1m",
  dim: "\x1b[2m",
  cyan: "\x1b[36m",
  yellow: "\x1b[33m",
  green: "\x1b[32m",
  red: "\x1b[31m",
  magenta: "\x1b[35m",
  blue: "\x1b[34m",
};

const hr = (char = "─", len = 72) => char.repeat(len);

function header(title: string) {
  console.log(`\n${C.bold}${C.cyan}${hr()}${C.reset}`);
  console.log(`${C.bold}${C.cyan}  ${title}${C.reset}`);
  console.log(`${C.cyan}${hr()}${C.reset}`);
}

function section(title: string) {
  console.log(`\n${C.bold}${C.yellow}▸ ${title}${C.reset}`);
}

function bullet(text: string, indent = 2) {
  console.log(`${" ".repeat(indent)}${C.dim}•${C.reset} ${text}`);
}

// ── Printer ───────────────────────────────────────────────────────────────────

function printItinerary(result: FullItinerary) {
  const { destinationInfo: di, activityPlan: ap, budgetBreakdown: bb } = result;

  // ── Summary ────────────────────────────────────────────────────────────────
  header(`✈  ${result.destination.toUpperCase()}  ·  ${result.travelDates}`);
  console.log(`\n  ${C.bold}${result.travelSummary}${C.reset}`);

  // ── Destination Info ───────────────────────────────────────────────────────
  header("1 / 3  DESTINATION OVERVIEW");
  console.log(`\n  ${di.overview}`);

  section("Weather during your trip");
  console.log(`  ${di.weatherDuringTrip}`);

  section("Visa & Entry");
  console.log(`  ${di.visaAndEntry}`);

  section("Getting Around");
  di.localTransport.forEach((t) => {
    console.log(`  ${C.bold}${t.mode}${C.reset} — ${t.tip}`);
  });

  section("Top Highlights");
  di.topHighlights.forEach((h) => bullet(h));

  section("Cultural Tips");
  di.culturalTips.forEach((t) => bullet(t));

  section("Safety");
  console.log(`  ${di.safetyNotes}`);

  // ── Day Plans ──────────────────────────────────────────────────────────────
  header("2 / 3  DAY-BY-DAY ITINERARY");

  ap.days.forEach((day: DayPlan) => {
    console.log(`\n${C.bold}${C.cyan}  Day ${day.day}  ·  ${day.date}  ·  ${day.theme}${C.reset}`);
    if (day.accommodation) {
      console.log(`  ${C.dim}Stay: ${day.accommodation}${C.reset}`);
    }

    day.activities.forEach((act) => {
      const categoryColor =
        act.category === "adventure"
          ? C.red
          : act.category === "food"
          ? C.yellow
          : act.category === "culture"
          ? C.magenta
          : C.blue;
      console.log(
        `\n    ${C.bold}${act.time}${C.reset}  ${categoryColor}[${act.category}]${C.reset}  ${C.bold}${act.name}${C.reset}`
      );
      console.log(`    ${act.description}`);
      console.log(
        `    ${C.dim}~${act.durationHours}h  ·  ${act.estimatedCostPerPerson}${C.reset}${act.bookingTip ? `  ${C.green}Tip: ${act.bookingTip}${C.reset}` : ""}`
      );
    });

    console.log(`\n    ${C.yellow}Lunch:${C.reset}  ${day.lunchRecommendation}`);
    console.log(`    ${C.yellow}Dinner:${C.reset} ${day.dinnerRecommendation}`);
    if (day.movingTip) {
      console.log(`    ${C.dim}Getting around: ${day.movingTip}${C.reset}`);
    }
  });

  section("Packing List");
  ap.packingList.forEach((item) => bullet(item));

  // ── Budget ─────────────────────────────────────────────────────────────────
  header("3 / 3  BUDGET BREAKDOWN");

  console.log(
    `\n  ${C.bold}Estimated total: $${bb.estimatedTotalUsd.low}–$${bb.estimatedTotalUsd.high} USD${C.reset}  ${C.dim}(${bb.currency})${C.reset}`
  );

  section("By Category");
  bb.categories.forEach((cat) => {
    console.log(`\n  ${C.bold}${cat.category}${C.reset}  ${C.dim}~$${cat.estimatedUsdPerDay}/day${C.reset}`);
    console.log(`    ${cat.tips}`);
  });

  section("Money Tips");
  bb.moneyTips.forEach((tip) => bullet(tip));

  console.log(`\n  ${C.bold}Tipping:${C.reset} ${bb.tippingCulture}`);
  console.log(`  ${C.bold}Payments:${C.reset} ${bb.paymentMethods}`);

  console.log(`\n${C.cyan}${hr()}${C.reset}\n`);
}

// ── Helpers ───────────────────────────────────────────────────────────────────

async function prompt(rl: readline.Interface, question: string): Promise<string> {
  const answer = await rl.question(`${C.bold}${question}${C.reset} `);
  return answer.trim();
}

const BUDGET_TIERS = ["budget", "mid-range", "luxury"] as const;
const BUDGET_LABELS = "1) budget  2) mid-range  3) luxury";

async function promptBudget(rl: readline.Interface): Promise<"budget" | "mid-range" | "luxury"> {
  while (true) {
    const raw = await prompt(rl, `Budget tier (${BUDGET_LABELS}):`);
    const normalised = raw.toLowerCase().trim();
    if (normalised === "1") return "budget";
    if (normalised === "2") return "mid-range";
    if (normalised === "3") return "luxury";
    if ((BUDGET_TIERS as readonly string[]).includes(normalised)) {
      return normalised as "budget" | "mid-range" | "luxury";
    }
    console.log(`${C.red}  Please enter budget, mid-range, luxury — or 1, 2, 3.${C.reset}`);
  }
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  console.log(`\n${C.bold}${C.cyan}Vacation Planner${C.reset}`);
  console.log(`${C.dim}Powered by Google Genkit · Vertex AI · Gemini 1.5 Pro${C.reset}\n`);

  const rl = readline.createInterface({ input, output });

  let destination: string;
  let startDate: string;
  let durationDays: number;
  let budget: "budget" | "mid-range" | "luxury";
  let interests: string[];
  let travelersCount: number;
  let specialRequirements: string | undefined;

  // Allow fully inline invocation: npm run plan -- "Tokyo" "2026-10-01" 7 mid-range "food,history" 2
  const args = process.argv.slice(2);
  if (args.length >= 5) {
    [destination, startDate] = args;
    durationDays = Number(args[2]);
    budget = args[3] as "budget" | "mid-range" | "luxury";
    interests = args[4].split(",").map((s) => s.trim());
    travelersCount = args[5] ? Number(args[5]) : 1;
    specialRequirements = args[6] || undefined;
    console.log(`${C.dim}Using arguments from command line.${C.reset}\n`);
  } else {
    destination = await prompt(rl, "Destination (city / region / country):");
    startDate = await prompt(rl, "Start date (YYYY-MM-DD):");
    const durStr = await prompt(rl, "Duration (days):");
    durationDays = parseInt(durStr, 10);
    budget = await promptBudget(rl);
    const interestsStr = await prompt(rl, "Interests (comma-separated, e.g. food, hiking, art):");
    interests = interestsStr.split(",").map((s) => s.trim()).filter(Boolean);
    const countStr = await prompt(rl, "Number of travellers [1]:");
    travelersCount = countStr ? parseInt(countStr, 10) : 1;
    const req = await prompt(rl, "Special requirements (dietary, accessibility, etc.) [none]:");
    specialRequirements = (req && req.toLowerCase() !== "none") ? req : undefined;
  }

  rl.close();

  const isMock = process.env.MOCK_MODE === "true";
  console.log(`\n${C.bold}Planning your trip to ${destination}...${C.reset}`);
  if (isMock) console.log(`${C.yellow}⚠ MOCK_MODE enabled — using sample data, no API calls made.${C.reset}`);
  const startTime = Date.now();

  const result = isMock
    ? { ...MOCK_ITINERARY, destination, travelDates: `${startDate} → (${durationDays}d)` }
    : await planVacationFlow({
        destination,
        startDate,
        durationDays,
        budget,
        interests,
        travelersCount,
        specialRequirements,
      });

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log(`${C.green}✓ Itinerary ready in ${elapsed}s${C.reset}`);

  printItinerary(result);
}

main().catch((err) => {
  console.error(`\n${C.red}Fatal error:${C.reset}`, err);
  process.exit(1);
});
