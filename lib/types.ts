export type Verdict = "GO" | "HOLD" | "KILL";

export interface Source {
  title: string;
  url: string;
  snippet: string;
  weight: number;
  spider: string;
}

export interface RivalInsight {
  competitor: string;
  weaknesses: string[];
  targetRevision: string;
  attackVectors: string[];
  killProbability: number;
}

export interface SignalResult {
  id: string;
  task: string;
  verdict: Verdict;
  confidence: number;
  sources: Source[];
  nextAction: string;
  reasoning: string;
  spidersUsed: string[];
  humanReviewRequired: boolean;
  createdAt: string;
  paymentTx?: string;
  attestationTx?: string;
  rival?: RivalInsight;
}

export interface SpiderSignal {
  spider: string;
  score: number;
  sources: Source[];
  notes: string;
}
