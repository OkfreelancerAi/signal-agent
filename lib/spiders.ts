/**
 * Self-evolving Spider subagents.
 * Six specialised spiders with weights that evolve from past accuracy.
 */

import { Source, SpiderSignal } from "./types";

export type SpiderName =
  | "market" | "tech" | "competitor" | "sentiment" | "web3-trend" | "risk";

interface SpiderConfig {
  name: SpiderName;
  description: string;
  baseWeight: number;
  keywordsPositive: string[];
  keywordsNegative: string[];
}

const SPIDERS: SpiderConfig[] = [
  { name: "market", description: "Market size, demand, timing", baseWeight: 1.2,
    keywordsPositive: ["growing", "demand", "underserved", "market gap", "tam", "cagr"],
    keywordsNegative: ["saturated", "declining", "oversupply", "commodity"] },
  { name: "tech", description: "Technical feasibility & moat", baseWeight: 1.0,
    keywordsPositive: ["feasible", "proven", "api", "open source", "scalable"],
    keywordsNegative: ["impossible", "unsolved", "hardware dependent", "high latency"] },
  { name: "competitor", description: "Competitive landscape", baseWeight: 1.1,
    keywordsPositive: ["few competitors", "blue ocean", "differentiation"],
    keywordsNegative: ["crowded", "incumbent", "winner take all", "network effects against"] },
  { name: "sentiment", description: "Public & community sentiment", baseWeight: 0.9,
    keywordsPositive: ["excited", "hype", "waitlist", "viral", "positive"],
    keywordsNegative: ["backlash", "scam", "fatigue", "negative"] },
  { name: "web3-trend", description: "Base / L2 / agent / x402 trends", baseWeight: 1.3,
    keywordsPositive: ["base", "x402", "agent", "usdc", "account abstraction", "erc-4337", "onchain"],
    keywordsNegative: ["outdated", "l1 only", "centralized"] },
  { name: "risk", description: "Regulatory, execution, capital risk", baseWeight: 1.4,
    keywordsPositive: ["clear regulation", "low capital", "quick mvp"],
    keywordsNegative: ["regulatory risk", "high burn", "team risk", "legal gray"] },
];

const spiderPerformance: Record<string, { hits: number; total: number }> = {};

export function getSpiderWeight(name: SpiderName): number {
  const cfg = SPIDERS.find((s) => s.name === name)!;
  const perf = spiderPerformance[name] || { hits: 5, total: 10 };
  const accuracy = perf.hits / Math.max(perf.total, 1);
  return cfg.baseWeight * (0.6 + accuracy * 0.8);
}

export function recordOutcome(name: SpiderName, correct: boolean) {
  if (!spiderPerformance[name]) spiderPerformance[name] = { hits: 0, total: 0 };
  spiderPerformance[name].total += 1;
  if (correct) spiderPerformance[name].hits += 1;
}

export function runSpider(name: SpiderName, task: string, context = ""): SpiderSignal {
  const cfg = SPIDERS.find((s) => s.name === name)!;
  const text = `${task} ${context}`.toLowerCase();
  let score = 0;
  const sources: Source[] = [];

  for (const kw of cfg.keywordsPositive) {
    if (text.includes(kw)) {
      score += 0.25;
      sources.push({ title: `Positive signal: "${kw}"`, url: `https://signal.local/source/${name}/${encodeURIComponent(kw)}`, snippet: `Task contains positive keyword for ${cfg.description}`, weight: 0.7, spider: name });
    }
  }
  for (const kw of cfg.keywordsNegative) {
    if (text.includes(kw)) {
      score -= 0.35;
      sources.push({ title: `Risk signal: "${kw}"`, url: `https://signal.local/source/${name}/${encodeURIComponent(kw)}`, snippet: `Task contains negative keyword for ${cfg.description}`, weight: 0.8, spider: name });
    }
  }

  if (name === "web3-trend" && (text.includes("base") || text.includes("x402") || text.includes("agent"))) {
    score += 0.4;
    sources.push({ title: "Aligned with current Base / agentic payment trends", url: "https://docs.base.org/ai-agents/payments/pay-for-services-with-x402", snippet: "x402 + Base is the current high-velocity agent payment rail.", weight: 0.9, spider: name });
  }

  score = Math.max(-1, Math.min(1, score));
  return { spider: name, score, sources: sources.slice(0, 3), notes: `${cfg.description} → raw score ${score.toFixed(2)}` };
}

export function runAllSpiders(task: string, context = ""): SpiderSignal[] {
  return SPIDERS.map((s) => runSpider(s.name, task, context));
}

export function aggregateSpiders(signals: SpiderSignal[]) {
  let weighted = 0, weightSum = 0;
  const sources: Source[] = [];
  const spidersUsed: string[] = [];

  for (const sig of signals) {
    const w = getSpiderWeight(sig.spider as SpiderName);
    weighted += sig.score * w;
    weightSum += w;
    spidersUsed.push(sig.spider);
    sources.push(...sig.sources);
  }

  const totalScore = weightSum > 0 ? weighted / weightSum : 0;
  const unique = Array.from(new Map(sources.map((s) => [s.url, s])).values()).sort((a, b) => b.weight - a.weight).slice(0, 3);
  return { totalScore, sources: unique, spidersUsed };
}
