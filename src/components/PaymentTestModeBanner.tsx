import { getPaddleEnvironment } from "@/lib/paddle";

export function PaymentTestModeBanner() {
  if (getPaddleEnvironment() !== "sandbox") return null;
  return (
    <div className="w-full border-b border-[#DEDBD1] bg-[#F4E5C3] px-4 py-2.5 text-center text-xs font-medium text-[#082738]">
      Preview runs in test mode — use card 4242 4242 4242 4242 to try checkout.{" "}
      <a
        href="https://docs.lovable.dev/features/payments#test-and-live-environments"
        target="_blank"
        rel="noopener noreferrer"
        className="underline underline-offset-4 hover:opacity-75"
      >
        Learn more
      </a>
    </div>
  );
}
