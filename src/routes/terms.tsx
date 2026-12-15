import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Service — ClauseGraph" },
      { name: "description", content: "Terms and conditions for using ClauseGraph." },
      { property: "og:title", content: "Terms of Service — ClauseGraph" },
      { property: "og:description", content: "Terms and conditions for using ClauseGraph." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TermsPage,
});

function TermsPage() {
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
          <span className="inline-block rounded-full bg-[#F4E5C3] px-3 py-1 text-xs font-medium text-[#082738]">
            Agreement
          </span>
          <h1 className="font-editorial mt-4 text-[36px] leading-[1.2] text-[#082738]">
            Terms of Service
          </h1>
          <p className="mt-2 text-sm text-[#082738]/70">Last updated: 25 July 2026</p>

          <div className="mt-8 space-y-6 text-base leading-7 text-[#082738]/90">
            <p>
              These Terms govern your use of ClauseGraph (&quot;the Service&quot;), operated by ClauseGraph
              (&quot;we&quot;, &quot;us&quot;). By creating an account or using the Service you agree to these Terms.
            </p>

            <h2 className="font-editorial text-2xl text-[#082738]">1. The Service</h2>
            <p>
              ClauseGraph is a legal-technology tool that analyses contract portfolios against
              regulatory text. Output is informational only, is generated in part by automated
              systems, and does not constitute legal advice. All output is marked for legal review
              and must be reviewed by qualified counsel before use.
            </p>

            <h2 className="font-editorial text-2xl text-[#082738]">2. Your account</h2>
            <p>
              You must provide accurate account information, keep credentials confidential, and are
              responsible for activity under your account. You must have authority to bind your
              organization if you sign up on its behalf.
            </p>

            <h2 className="font-editorial text-2xl text-[#082738]">3. Acceptable use</h2>
            <p>You must not:</p>
            <ul className="list-disc pl-6 space-y-1.5">
              <li>Use the Service unlawfully, fraudulently, or to send spam.</li>
              <li>Infringe intellectual-property rights or upload content you have no rights to.</li>
              <li>Probe, scan, scrape, or interfere with security of the Service.</li>
              <li>Reverse engineer, resell, or circumvent technical limits of the Service.</li>
            </ul>

            <h2 className="font-editorial text-2xl text-[#082738]">4. Payments &amp; subscriptions</h2>
            <p>
              Our order process is conducted by our online reseller <strong>Paddle.com</strong>.
              Paddle.com is the Merchant of Record for all our orders. Paddle provides all customer
              service inquiries and handles returns. Payment, billing, tax, cancellation, and refund
              mechanics are governed by the{" "}
              <a
                href="https://www.paddle.com/legal/checkout-buyer-terms"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#082738] underline underline-offset-4"
              >
                Paddle Buyer Terms
              </a>
              .
            </p>

            <h2 className="font-editorial text-2xl text-[#082738]">5. Intellectual property</h2>
            <p>
              We retain all right, title, and interest in the Service, including software,
              documentation, and branding. We grant you a limited, non-exclusive, non-transferable
              right to use the Service within your selected plan. You retain ownership of the
              content you upload; you grant us a limited license to host and process it solely to
              provide the Service.
            </p>

            <h2 className="font-editorial text-2xl text-[#082738]">6. Suspension &amp; termination</h2>
            <p>
              We may suspend or terminate access for material breach of these Terms, non-payment,
              fraud or security risk, or repeated or serious policy violations. Upon termination
              you may export your data within 30 days; after that we will delete it.
            </p>

            <h2 className="font-editorial text-2xl text-[#082738]">7. Warranties &amp; liability</h2>
            <p>
              The Service is provided &quot;as is&quot; without warranties of any kind to the fullest extent
              permitted by law. We do not guarantee uninterrupted or error-free performance. To the
              maximum extent permitted by law, our aggregate liability is capped at the fees you
              paid in the 12 months preceding a claim. We are not liable for indirect, consequential
              or special damages. Nothing excludes liability that cannot be excluded by law.
            </p>

            <h2 className="font-editorial text-2xl text-[#082738]">8. AI outputs</h2>
            <p>
              The Service uses generative AI. Outputs may be inaccurate or incomplete and are not
              suitable for regulated professional advice without human oversight. You are
              responsible for prompts, use of outputs, and having rights to any input content. We
              may remove or restrict content and refuse or filter outputs, including suspending
              accounts for repeated violations.
            </p>

            <h2 className="font-editorial text-2xl text-[#082738]">9. Governing law</h2>
            <p>
              These Terms are governed by the laws of the jurisdiction in which ClauseGraph is
              established. Disputes will be resolved in the courts of that jurisdiction.
            </p>

            <h2 className="font-editorial text-2xl text-[#082738]">10. Contact</h2>
            <p>
              Questions about these Terms:{" "}
              <a href="mailto:legal@clausegraph.app" className="font-medium text-[#082738] underline underline-offset-4">
                legal@clausegraph.app
              </a>
              .
            </p>
          </div>
        </article>

        <div className="mx-auto mt-8 flex max-w-[820px] flex-wrap gap-4 text-[14px] font-medium text-[#082738]/70 sm:gap-6">
          <Link to="/privacy" className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center hover:text-[#082738] hover:underline sm:min-h-0 sm:min-w-0">Privacy</Link>
          <Link to="/refund" className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center hover:text-[#082738] hover:underline sm:min-h-0 sm:min-w-0">Refunds</Link>
          <Link to="/" className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center hover:text-[#082738] hover:underline sm:min-h-0 sm:min-w-0">Home</Link>
        </div>
      </main>
    </div>
  );
}
