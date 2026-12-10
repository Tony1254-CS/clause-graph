import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/refund")({
  head: () => ({
    meta: [
      { title: "Refund Policy — ClauseGraph" },
      { name: "description", content: "ClauseGraph 30-day money-back guarantee and refund policy." },
      { property: "og:title", content: "Refund Policy — ClauseGraph" },
      { property: "og:description", content: "30-day money-back guarantee on ClauseGraph subscriptions." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RefundPage,
});

function RefundPage() {
  return (
    <main className="min-h-screen bg-[#FBF6E6] px-6 py-12 text-[#111111] md:py-16">
      <div className="mx-auto max-w-[820px]">
        <Link to="/" className="brio-btn-secondary">
          ← ClauseGraph
        </Link>

        <article className="mt-8 rounded-[24px] border-2 border-[#111111] bg-white p-6 shadow-[4px_4px_0_#111111] sm:p-10">
          <span
            aria-hidden="true"
            className="brio-sticker bg-[#FFD1E3]"
            style={{ ["--sticker-rot" as string]: "-2deg" }}
          >
            30-DAY GUARANTEE
          </span>
          <h1 className="font-display-lg mt-4 text-[#111111]">Refund Policy</h1>
          <p className="type-label mt-2 text-[#4A4A4A]">Last updated: 25 July 2026</p>

          <div className="mt-8 space-y-6 text-[15.5px] leading-[1.65] text-[#111111]">
            <p>
              <strong>30-day money-back guarantee.</strong> If ClauseGraph isn&apos;t the right fit, you
              can request a full refund within 30 days of your order date. No questions asked.
            </p>

            <h2 className="font-display text-[24px] uppercase text-[#111111]">How to request a refund</h2>
            <p>
              Refunds are processed by our payment provider, <strong>Paddle</strong>, which is the
              merchant of record for all ClauseGraph subscriptions. You have two ways to request one:
            </p>
            <ul className="list-disc pl-6 space-y-1.5">
              <li>
                Visit{" "}
                <a
                  href="https://paddle.net"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#0B7A4B] underline"
                >
                  paddle.net
                </a>{" "}
                and look up your order using the email address you used at checkout.
              </li>
              <li>
                Email us at{" "}
                <a
                  href="mailto:support@clausegraph.app"
                  className="font-semibold text-[#0B7A4B] underline"
                >
                  support@clausegraph.app
                </a>{" "}
                and we&apos;ll initiate the refund on your behalf.
              </li>
            </ul>

            <p>
              Refunds are returned to the original payment method within 5–10 business days,
              depending on your bank or card issuer.
            </p>

            <h2 className="font-display text-[24px] uppercase text-[#111111]">After the refund window</h2>
            <p>
              Beyond 30 days you can cancel your subscription at any time from the billing portal
              — you will keep access until the end of the current billing period and won&apos;t be
              charged again.
            </p>
          </div>
        </article>

        <div className="mt-8 flex flex-wrap gap-6 text-[14px] font-semibold text-[#4A4A4A]">
          <Link to="/terms" className="hover:text-[#111111] hover:underline">Terms</Link>
          <Link to="/privacy" className="hover:text-[#111111] hover:underline">Privacy</Link>
          <Link to="/" className="hover:text-[#111111] hover:underline">Home</Link>
        </div>
      </div>
    </main>
  );
}
