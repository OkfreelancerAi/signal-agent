import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "signal-agent",
    version: "1.1.0",
    price: "3.50 USDC",
    network: "Base",
    features: ["x402", "spiders", "rival-scanner", "onchain-attestation"],
  });
}
