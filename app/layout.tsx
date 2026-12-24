export const metadata = {
  title: "Signal Agent – GO / HOLD / KILL + Rival Scanner",
  description: "Pay 3.50 USDC on Base via x402. Get a verdict, sources, next action and optional competitor kill map.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
