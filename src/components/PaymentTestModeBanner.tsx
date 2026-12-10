import { getPaddleEnvironment } from "@/lib/paddle";

export function PaymentTestModeBanner() {
  if (getPaddleEnvironment() !== "sandbox") return null;
  return (
    <div className="w-full border-b-2 border-[#111111] bg-[#FFF08A] px-4 py-2 text-center font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#111111]">
      Preview runs in test mode — use card 4242 4242 4242 4242 to try checkout.{" "}
      <a
        href="https://docs.lovable.dev/features/payments#test-and-live-environments"
        target="_blank"
        rel="noopener noreferrer"
        className="underline decoration-2 underline-offset-2 hover:text-[#0B7A4B]"
      >
        Learn more
      </a>
    </div>
  );
}
