# Signal Agent + Rival Scanner

**GO / HOLD / KILL** check for any task or idea.  
**3.50 USDC** per call on **Base** via **x402**.  
No account. No API key. Pay-per-request.

**Brilliant twist – Rival Scanner**: pass a competitor and get their weaknesses, a revised target that out-positions them, legitimate attack vectors, and a kill-probability score.

Operated by ok freelancer · Brugge (BE)  
AI-generated + human-reviewed · No guaranteed outcomes · 48h refund window

---

## What you get

| Field | Description |
|-------|-------------|
| `verdict` | `GO` · `HOLD` · `KILL` |
| `confidence` | 0–100 |
| `sources` | 3 weighted sources |
| `nextAction` | One concrete next step |
| `rival` | (optional) weaknesses + targetRevision + attackVectors + killProbability |
| `humanReviewRequired` | Auto-flag for low confidence |
| `paymentTx` / `attestationTx` | Onchain proofs |

## Architecture

1. **Self-evolving Spider Subagents** (market, tech, competitor, sentiment, web3-trend, risk)
2. **x402 native payments** – HTTP 402 + PAYMENT-REQUIRED
3. **Onchain validation** – SignalAttestation.sol (result hash, 48h refund ledger)
4. **Rival Scanner** – competitive intelligence mode that revises targets and maps weaknesses
5. **Revenue guarantee** – 48h dispute window + human-review flag

## Quick start

```bash
npm install
cp .env.example .env   # set X402_PAY_TO
npm run dev
```

```bash
curl -X POST http://localhost:3000/api/v1/signal \
  -H "Content-Type: application/json" \
  -H "PAYMENT-SIGNATURE: demo:0xabc" \
  -d '{"task":"Launch x402 research agent on Base","competitor":"LegacyResearchCo"}'
```

## Deploy

GitHub → Vercel. Set `X402_PAY_TO` and optional `OPERATOR_PRIVATE_KEY`.

MIT · Built for the agentic economy on Base.
