import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Notice — ClauseGraph" },
      { name: "description", content: "How ClauseGraph collects, uses, and protects your data." },
      { property: "og:title", content: "Privacy Notice — ClauseGraph" },
      { property: "og:description", content: "How ClauseGraph collects, uses, and protects your data." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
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
          <span className="inline-block rounded-full bg-[#C7E3DE] px-3 py-1 text-xs font-medium text-[#082738]">
            Legal notice
          </span>
          <h1 className="font-editorial mt-4 text-[36px] leading-[1.2] text-[#082738]">
            Privacy Notice
          </h1>
          <p className="mt-2 text-sm text-[#082738]/70">Last updated: 25 July 2026</p>

          <div className="mt-8 space-y-6 text-base leading-7 text-[#082738]/90">
            <p>
              ClauseGraph (&quot;we&quot;, &quot;us&quot;) is the data controller for the personal data we collect when
              you use the Service. This notice explains what we collect, why, and your rights.
            </p>

            <h2 className="font-editorial text-2xl text-[#082738]">1. Data we collect</h2>
            <ul className="list-disc pl-6 space-y-1.5">
              <li><strong>Account data:</strong> name, email, login credentials.</li>
              <li><strong>Workspace content:</strong> contracts and clauses you upload for analysis.</li>
              <li><strong>Usage &amp; telemetry:</strong> feature usage, timestamps, device identifiers, IP address.</li>
              <li><strong>Support messages:</strong> when you contact us for help.</li>
              <li>
                <strong>Payment data</strong> is collected by our merchant of record, Paddle. We
                receive only a customer identifier and subscription status, never card details.
              </li>
            </ul>

            <h2 className="font-editorial text-2xl text-[#082738]">2. Why we use it</h2>
            <ul className="list-disc pl-6 space-y-1.5">
              <li>To provide the Service (contract performance).</li>
              <li>To secure the Service and prevent fraud (legitimate interests).</li>
              <li>To improve the Service and diagnose issues (legitimate interests).</li>
              <li>To respond to support requests (contract performance).</li>
              <li>To comply with legal obligations (accounting, tax, response to authorities).</li>
            </ul>

            <h2 className="font-editorial text-2xl text-[#082738]">3. Who we share it with</h2>
            <ul className="list-disc pl-6 space-y-1.5">
              <li>Hosting and infrastructure providers (subprocessors).</li>
              <li>
                <strong>Paddle</strong>, our merchant of record, for sale of subscriptions, payment
                processing, subscription management, tax compliance, and invoicing.
              </li>
              <li>AI model providers (e.g. OpenAI, Google) that process prompts to generate output.</li>
              <li>Professional advisers (legal, accounting) where necessary.</li>
              <li>Authorities where required by law.</li>
            </ul>

            <h2 className="font-editorial text-2xl text-[#082738]">4. Retention</h2>
            <p>
              We keep account and workspace data for as long as your account is active and for a
              reasonable period after closure to comply with legal obligations. After that we delete
              or anonymize the data.
            </p>

            <h2 className="font-editorial text-2xl text-[#082738]">5. International transfers</h2>
            <p>
              We may transfer data outside your country to our subprocessors. Where required we use
              standard contractual clauses or rely on adequacy decisions to protect it.
            </p>

            <h2 className="font-editorial text-2xl text-[#082738]">6. Your rights</h2>
            <p>
              Depending on your jurisdiction you may have the right to access, correct, delete,
              restrict, port, or object to processing of your personal data, and to withdraw
              consent. To exercise these rights email{" "}
              <a href="mailto:privacy@clausegraph.app" className="font-medium text-[#082738] underline underline-offset-4">
                privacy@clausegraph.app
              </a>
              . We respond within one month. You may also lodge a complaint with your supervisory
              authority.
            </p>

            <h2 className="font-editorial text-2xl text-[#082738]">7. Security</h2>
            <p>
              We use appropriate technical and organisational measures — encryption in transit,
              access controls, and audit logging — to protect your data.
            </p>

            <h2 className="font-editorial text-2xl text-[#082738]">8. Cookies</h2>
            <p>
              We use essential cookies for authentication and session management. We do not use
              third-party advertising cookies.
            </p>

            <h2 className="font-editorial text-2xl text-[#082738]">9. Contact</h2>
            <p>
              Questions:{" "}
              <a href="mailto:privacy@clausegraph.app" className="font-medium text-[#082738] underline underline-offset-4">
                privacy@clausegraph.app
              </a>
              .
            </p>
          </div>
        </article>

        <div className="mx-auto mt-8 flex max-w-[820px] flex-wrap gap-4 text-[14px] font-medium text-[#082738]/70 sm:gap-6">
          <Link to="/terms" className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center hover:text-[#082738] hover:underline sm:min-h-0 sm:min-w-0">Terms</Link>
          <Link to="/refund" className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center hover:text-[#082738] hover:underline sm:min-h-0 sm:min-w-0">Refunds</Link>
          <Link to="/" className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center hover:text-[#082738] hover:underline sm:min-h-0 sm:min-w-0">Home</Link>
        </div>
      </main>
    </div>
  );
}
