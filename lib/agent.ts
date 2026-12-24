import { v4 as uuidv4 } from "uuid";
import { aggregateSpiders, runAllSpiders } from "./spiders";
import { SignalResult, Verdict, RivalInsight } from "./types";

function decideVerdict(score: number): { verdict: Verdict; confidence: number } {
  if (score >= 0.35) return { verdict: "GO", confidence: Math.min(95, 55 + score * 40) };
  if (score <= -0.25) return { verdict: "KILL", confidence: Math.min(92, 50 + Math.abs(score) * 45) };
  return { verdict: "HOLD", confidence: 45 + Math.abs(score) * 20 };
}

function generateNextAction(verdict: Verdict, task: string): string {
  switch (verdict) {
    case "GO":
      return `Ship a minimal version of "${task.slice(0, 60)}…" within 7 days and measure one leading indicator.`;
    case "HOLD":
      return `Run a 48-hour customer discovery sprint or a cheap paid test before committing more resources.`;
    case "KILL":
      return `Archive the idea, extract any reusable assets, and reallocate time to higher-signal opportunities.`;
  }
}

function generateReasoning(verdict: Verdict, score: number, spidersUsed: string[], task: string): string {
  return [
    `Aggregated spider score: ${score.toFixed(3)} (range −1…+1).`,
    `Active spiders: ${spidersUsed.join(", ")}.`,
    `Verdict ${verdict} chosen because the weighted signals ${
      verdict === "GO" ? "lean clearly positive" : verdict === "KILL" ? "show material downside or saturation" : "are mixed / insufficient"
    }.`,
    `This is an AI-generated first pass; high-stakes decisions should still receive human review.`,
  ].join(" ");
}

function runRivalScanner(competitor: string, task: string): RivalInsight {
  const c = competitor.toLowerCase();
  const weaknesses: string[] = [];
  const attackVectors: string[] = [];

  if (c.includes("legacy") || c.includes("enterprise") || c.includes("old")) {
    weaknesses.push("Slow release cycle / legacy stack");
    attackVectors.push("Ship weekly, use x402 for instant monetization they can't match");
  }
  if (c.includes("central") || c.includes("closed") || c.includes("api key")) {
    weaknesses.push("Requires API keys / accounts → high friction for agents");
    attackVectors.push("Stay pure x402 + no-account. Agents prefer zero-friction.");
  }
  if (!c.includes("base") && !c.includes("l2")) {
    weaknesses.push("Not optimized for Base / L2 agent economy");
    attackVectors.push("Own the Base agentic payment narrative first");
  }
  weaknesses.push("Likely higher pricing or subscription model");
  attackVectors.push("Undercut with 3.50 USDC pure pay-per-call");

  if (weaknesses.length < 2) {
    weaknesses.push("Generic positioning – easy to differentiate on speed + onchain proof");
    attackVectors.push("Publish every result onchain so trust is verifiable");
  }

  const killProbability = Math.min(88, 45 + weaknesses.length * 12);

  return {
    competitor,
    weaknesses,
    targetRevision: `Pivot "${task.slice(0, 50)}" into a faster, x402-native, onchain-attested alternative that makes ${competitor} look expensive and slow.`,
    attackVectors,
    killProbability,
  };
}

export async function runSignalAgent(
  task: string,
  context = "",
  competitor?: string
): Promise<SignalResult> {
  if (!task || task.trim().length < 8) {
    throw new Error("Task description too short");
  }

  const signals = runAllSpiders(task, context);
  const { totalScore, sources, spidersUsed } = aggregateSpiders(signals);
  const { verdict, confidence } = decideVerdict(totalScore);

  const humanReviewRequired =
    confidence < 55 || Math.abs(totalScore) < 0.15 || task.toLowerCase().includes("high stakes");

  const result: SignalResult = {
    id: uuidv4(),
    task: task.trim(),
    verdict,
    confidence: Math.round(confidence),
    sources,
    nextAction: generateNextAction(verdict, task),
    reasoning: generateReasoning(verdict, totalScore, spidersUsed, task),
    spidersUsed,
    humanReviewRequired,
    createdAt: new Date().toISOString(),
  };

  if (competitor && competitor.trim().length > 1) {
    result.rival = runRivalScanner(competitor.trim(), task);
    if (result.rival.killProbability > 60 && verdict !== "KILL") {
      result.confidence = Math.min(95, result.confidence + 8);
      result.nextAction = `Execute the revised target against ${competitor}: ${result.rival.targetRevision}`;
    }
  }

  return result;
}
