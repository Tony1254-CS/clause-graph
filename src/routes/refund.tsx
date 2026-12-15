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
    <div className="min-h-screen bg-[#FDF8EC] text-[#082738]">
      <div className="bg-[#BDE1F5] px-4 pt-6 pb-20 sm:px-8 lg:px-20">
        <div className="mx-auto flex max-w-[820px] items-center justify-between">
          <Link to="/" className="coastal-pill-outline bg-[#FDF8EC]">
            ← ClauseGraph
          </Link>
        </div>
      </div>

      <main className="-mt-12 px-4 pb-16 sm:px-8">
        <article className="mx-auto max-w-[820px] rounded-[32px] border border-[#DEDBD1] bg-[#FDF8EC] p-6 sm:p-10">
          <span className="inline-block rounded-full bg-[#C4E0EB] px-3 py-1 text-xs font-medium text-[#082738]">
            30-day guarantee
          </span>
          <h1 className="font-editorial mt-4 text-[36px] leading-[1.2] text-[#082738]">
            Refund Policy
          </h1>
          <p className="mt-2 text-sm text-[#082738]/70">Last updated: 25 July 2026</p>

          <div className="mt-8 space-y-6 text-base leading-7 text-[#082738]/90">
            <p>
              <strong>30-day money-back guarantee.</strong> If ClauseGraph isn&apos;t the right fit, you
              can request a full refund within 30 days of your order date. No questions asked.
            </p>

            <h2 className="font-editorial text-2xl text-[#082738]">How to request a refund</h2>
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
                  className="font-medium text-[#082738] underline underline-offset-4"
                >
                  paddle.net
                </a>{" "}
                and look up your order using the email address you used at checkout.
              </li>
              <li>
                Email us at{" "}
                <a
                  href="mailto:support@clausegraph.app"
                  className="font-medium text-[#082738] underline underline-offset-4"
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

            <h2 className="font-editorial text-2xl text-[#082738]">After the refund window</h2>
            <p>
              Beyond 30 days you can cancel your subscription at any time from the billing portal
              — you will keep access until the end of the current billing period and won&apos;t be
              charged again.
            </p>
          </div>
        </article>

        <div className="mx-auto mt-8 flex max-w-[820px] flex-wrap gap-4 text-sm text-[#082738]/70 sm:gap-6">
          <Link to="/terms" className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center hover:text-[#082738] hover:underline underline-offset-4 sm:min-h-0 sm:min-w-0">Terms</Link>
          <Link to="/privacy" className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center hover:text-[#082738] hover:underline underline-offset-4 sm:min-h-0 sm:min-w-0">Privacy</Link>
          <Link to="/" className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center hover:text-[#082738] hover:underline underline-offset-4 sm:min-h-0 sm:min-w-0">Home</Link>
        </div>
      </main>
    </div>
  );
}
