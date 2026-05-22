import "dotenv/config";
import * as readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { analyzeHackathonFlow } from "./flows/analyzeFlow.js";
import { persistAnalysis } from "./firestore.js";
import type { FullAnalysis } from "./schemas.js";

// ── Pretty printer ────────────────────────────────────────────────────────────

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

const hr = (char = "─", len = 70) => char.repeat(len);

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

function printAnalysis(result: FullAnalysis) {
  const { problemAnalysis: pa, techRecommendation: tr, implementationPlan: ip, riskAssessment: ra } = result;

  // ── Problem Analysis ───────────────────────────────────────────────────────
  header("1 / 4  PROBLEM ANALYSIS");
  console.log(`\n  ${C.bold}${pa.oneLiner}${C.reset}`);
  console.log(`  ${C.dim}Domain: ${pa.domain} · Complexity: ${pa.complexity.toUpperCase()}${C.reset}\n`);

  section("Core Objective");
  console.log(`  ${pa.coreObjective}`);

  section("Key Requirements");
  pa.keyRequirements.forEach((r) => bullet(r));

  section("Implied Constraints");
  pa.impliedConstraints.forEach((c) => bullet(c));

  section("Success Metrics (what judges will look for)");
  pa.successMetrics.forEach((m) => bullet(m));

  // ── Tech Recommendation ───────────────────────────────────────────────────
  header("2 / 4  TECH RECOMMENDATION");
  console.log(`\n  ${C.bold}Architecture: ${tr.architecture.toUpperCase()}${C.reset}  |  Model: ${tr.primaryModel}`);
  if (tr.useFirebase) {
    console.log(`  ${C.green}✓ Firebase recommended${C.reset}  ${C.dim}${tr.firebaseReason}${C.reset}`);
  }

  section("GCP Services");
  tr.gcpServices.forEach((s) => {
    const tag = s.required ? `${C.green}[required]${C.reset}` : `${C.dim}[optional]${C.reset}`;
    console.log(`  ${tag} ${C.bold}${s.service}${C.reset} — ${s.role}`);
  });

  section("Agent Design");
  tr.agentDesign.forEach((a, i) => {
    console.log(`\n  ${C.bold}${C.magenta}Agent ${i + 1}: ${a.agentName}${C.reset}`);
    console.log(`    Responsibility: ${a.responsibility}`);
    console.log(`    Tools: ${a.tools.join(", ") || "none"}`);
  });

  section("Fallback Architecture (if time is short)");
  console.log(`  ${C.dim}${tr.alternativeApproach}${C.reset}`);

  // ── Implementation Plan ───────────────────────────────────────────────────
  header("3 / 4  IMPLEMENTATION PLAN");

  section("Features");
  const tiers = ["must-have", "should-have", "nice-to-have"] as const;
  tiers.forEach((tier) => {
    const features = ip.features.filter((f) => f.tier === tier);
    if (!features.length) return;
    const color = tier === "must-have" ? C.red : tier === "should-have" ? C.yellow : C.dim;
    console.log(`\n  ${color}${C.bold}${tier.toUpperCase()}${C.reset}`);
    features.forEach((f) => {
      console.log(`  ${color}•${C.reset} ${C.bold}${f.name}${C.reset} ${C.dim}(~${f.estimatedMinutes}min · ${f.owner})${C.reset}`);
      console.log(`    ${f.description}`);
    });
  });

  section("Hour-by-Hour Schedule");
  ip.phases.forEach((phase) => {
    console.log(`\n  ${C.bold}${C.cyan}${phase.timeBlock}  ${phase.phase}${C.reset}`);
    console.log(`  ${C.dim}Assigned: ${phase.assignedTo.join(", ")}${C.reset}`);
    phase.tasks.forEach((t) => bullet(t));
    console.log(`  ${C.green}✓ Milestone: ${phase.milestone}${C.reset}`);
  });

  section("3-Minute Demo Script");
  const ds = ip.demoScript;
  console.log(`\n  ${C.bold}Hook (10s):${C.reset} "${ds.hook}"`);
  console.log(`  ${C.bold}Problem (30s):${C.reset} ${ds.problemStatement}`);
  console.log(`  ${C.bold}Walkthrough:${C.reset}`);
  ds.solutionWalkthrough.forEach((step, i) => bullet(`Step ${i + 1}: ${step}`));
  console.log(`  ${C.bold}Tech highlight:${C.reset} ${ds.technicalHighlight}`);
  console.log(`  ${C.bold}Closing (15s):${C.reset} "${ds.closingImpact}"`);

  // ── Risk Assessment ───────────────────────────────────────────────────────
  header("4 / 4  RISK ASSESSMENT");

  section("Critical Path (must work for demo)");
  ra.criticalPath.forEach((task) => bullet(task));

  section("Risks");
  ra.risks.forEach((r) => {
    const impactColor = r.impact === "high" ? C.red : r.impact === "medium" ? C.yellow : C.dim;
    console.log(`\n  ${impactColor}${C.bold}[${r.likelihood}/${r.impact}]${C.reset} ${C.bold}${r.risk}${C.reset}`);
    console.log(`    ${C.green}Mitigation:${C.reset} ${r.mitigation}`);
    console.log(`    ${C.dim}Fallback: ${r.fallback}${C.reset}`);
  });

  console.log(`\n  ${C.dim}${ra.timeBufferAdvice}${C.reset}`);

  // ── Winning Angle ─────────────────────────────────────────────────────────
  header("★  WINNING ANGLE");
  console.log(`\n  ${C.bold}${result.winningAngle}${C.reset}\n`);

  console.log(`${C.cyan}${hr()}${C.reset}\n`);
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  console.log(`\n${C.bold}${C.cyan}DeployFest 2026 — AI Hackathon Analyzer${C.reset}`);
  console.log(`${C.dim}Powered by Google Genkit · Vertex AI · Gemini 1.5 Pro${C.reset}\n`);

  const problemStatement = process.argv.slice(2).join(" ").trim();

  let statement: string;

  if (problemStatement) {
    statement = problemStatement;
    console.log(`${C.dim}Using problem statement from args.${C.reset}`);
  } else {
    const rl = readline.createInterface({ input, output });
    console.log("Paste the problem statement below, then press Enter twice:\n");
    const lines: string[] = [];
    let emptyCount = 0;

    while (emptyCount < 1) {
      const line = await rl.question("");
      if (line === "") {
        emptyCount++;
      } else {
        emptyCount = 0;
        lines.push(line);
      }
    }
    rl.close();
    statement = lines.join("\n").trim();
  }

  if (!statement) {
    console.error(`${C.red}Error: No problem statement provided.${C.reset}`);
    process.exit(1);
  }

  console.log(`\n${C.bold}Running multi-agent analysis...${C.reset}`);
  const startTime = Date.now();

  const result = await analyzeHackathonFlow({
    problemStatement: statement,
    teamSize: 4,
    buildHours: 7,
  });

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log(`${C.green}✓ Analysis complete in ${elapsed}s${C.reset}`);

  printAnalysis(result);

  // Optionally persist to Firestore
  if (process.env.ENABLE_FIRESTORE === "true") {
    try {
      const docId = await persistAnalysis(result, statement);
      console.log(`${C.green}✓ Saved to Firestore: ${docId}${C.reset}\n`);
    } catch (err) {
      console.warn(`${C.yellow}⚠ Firestore save failed (non-fatal): ${err}${C.reset}\n`);
    }
  }
}

main().catch((err) => {
  console.error(`\n${C.red}Fatal error:${C.reset}`, err);
  process.exit(1);
});
