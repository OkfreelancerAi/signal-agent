import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { runSignalAgent } from "@/lib/agent";
import { buildPaymentRequirements, verifyPaymentHeader, PRICE_USDC } from "@/lib/x402";
import { v4 as uuidv4 } from "uuid";

const bodySchema = z.object({
  task: z.string().min(8).max(2000),
  context: z.string().max(4000).optional(),
  competitor: z.string().max(200).optional(),
});

export async function POST(req: NextRequest) {
  const requestId = uuidv4();

  const paymentHeader =
    req.headers.get("payment-signature") ||
    req.headers.get("x-payment") ||
    req.headers.get("X-PAYMENT");

  const paymentCheck = await verifyPaymentHeader(paymentHeader);

  if (!paymentCheck.valid) {
    const requirements = buildPaymentRequirements(requestId);
    return NextResponse.json(
      {
        error: "Payment Required",
        message: `Pay ${PRICE_USDC} USDC on Base to receive a GO / HOLD / KILL signal.`,
        ...requirements,
      },
      {
        status: 402,
        headers: {
          "PAYMENT-REQUIRED": Buffer.from(JSON.stringify(requirements)).toString("base64"),
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Expose-Headers": "PAYMENT-REQUIRED",
        },
      }
    );
  }

  let body: z.infer<typeof bodySchema>;
  try {
    const json = await req.json();
    body = bodySchema.parse(json);
  } catch (err) {
    return NextResponse.json({ error: "Invalid request body", details: String(err) }, { status: 400 });
  }

  try {
    const result = await runSignalAgent(body.task, body.context || "", body.competitor);
    result.paymentTx = paymentCheck.txHash;

    return NextResponse.json(
      {
        success: true,
        data: result,
        meta: {
          requestId,
          pricePaid: PRICE_USDC,
          network: "Base",
          humanReviewRequired: result.humanReviewRequired,
          note: result.humanReviewRequired
            ? "Low confidence or high-stakes – flagged for optional human review."
            : "AI-generated + spider ensemble. No guaranteed outcomes.",
        },
      },
      { status: 200, headers: { "Access-Control-Allow-Origin": "*" } }
    );
  } catch (err) {
    console.error("[signal] agent error", err);
    return NextResponse.json({ error: "Agent failed", details: String(err) }, { status: 500 });
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, PAYMENT-SIGNATURE, X-PAYMENT, payment-signature",
    },
  });
}
