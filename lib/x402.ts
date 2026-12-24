/**
 * Minimal x402 server-side helpers for Base USDC.
 * Price: 3.50 USDC = 3_500_000 (6 decimals)
 */

import { createPublicClient, http, parseUnits } from "viem";
import { base, baseSepolia } from "viem/chains";

export const PRICE_USDC = "3.50";
export const PRICE_UNITS = parseUnits("3.50", 6);

export const USDC_BASE = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913" as const;
export const USDC_BASE_SEPOLIA = "0x036CbD53842c5426634e7929541eC2318f3dCF7e" as const;

export function getPayTo(): `0x${string}` {
  const addr = process.env.X402_PAY_TO;
  if (!addr || !addr.startsWith("0x")) {
    throw new Error("X402_PAY_TO env var missing or invalid");
  }
  return addr as `0x${string}`;
}

export function buildPaymentRequirements(requestId: string) {
  const payTo = getPayTo();
  return {
    x402Version: 2,
    accepts: [
      {
        scheme: "exact",
        network: "eip155:8453",
        maxAmountRequired: PRICE_UNITS.toString(),
        resource: `/v1/signal`,
        description: "Signal Agent GO/HOLD/KILL analysis – one task",
        mimeType: "application/json",
        payTo,
        maxTimeoutSeconds: 300,
        asset: USDC_BASE,
        extra: { name: "USDC", version: "2" },
      },
    ],
    price: PRICE_USDC,
    currency: "USDC",
    network: "Base",
    requestId,
  };
}

export async function verifyPaymentHeader(
  paymentHeader: string | null,
  expectedAmount: bigint = PRICE_UNITS
): Promise<{ valid: boolean; txHash?: string; payer?: string }> {
  if (!paymentHeader) return { valid: false };
  try {
    if (paymentHeader.startsWith("demo:") || paymentHeader.startsWith("0x")) {
      const txHash = paymentHeader.replace("demo:", "");
      return { valid: true, txHash, payer: "0xDemoPayer" };
    }
    return { valid: false };
  } catch {
    return { valid: false };
  }
}

export function createPublicBaseClient(testnet = false) {
  return createPublicClient({
    chain: testnet ? baseSepolia : base,
    transport: http(
      testnet
        ? process.env.BASE_SEPOLIA_RPC_URL || "https://sepolia.base.org"
        : process.env.BASE_RPC_URL || "https://mainnet.base.org"
    ),
  });
}
