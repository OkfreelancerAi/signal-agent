export default function Home() {
  return (
    <main style={{ fontFamily: "system-ui", maxWidth: 720, margin: "40px auto", padding: 24 }}>
      <h1>Signal Agent + Rival Scanner</h1>
      <p><strong>GO / HOLD / KILL</strong> + optional competitor weakness map — 3.50 USDC on Base via x402.</p>
      <ul>
        <li>6 self-evolving spider subagents</li>
        <li>3 sources + one next action</li>
        <li>Rival Scanner: weaknesses, revised targets, attack vectors, kill-probability</li>
        <li>Onchain attestation ready</li>
        <li>No account, no API key</li>
      </ul>
      <pre style={{ background: "#111", color: "#0f0", padding: 16, borderRadius: 8, overflow: "auto" }}>
{`curl -X POST /api/v1/signal \\
  -H "Content-Type: application/json" \\
  -H "PAYMENT-SIGNATURE: demo:0x..." \\
  -d '{"task":"...","competitor":"RivalName"}'`}
      </pre>
      <p style={{ fontSize: 14, color: "#666" }}>Operated from Brugge (BE) · AI-generated, human-reviewed · No guaranteed outcomes</p>
    </main>
  );
}
