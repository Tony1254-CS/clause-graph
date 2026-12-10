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
    <main className="min-h-screen bg-[#FBF6E6] px-6 py-12 text-[#111111] md:py-16">
      <div className="mx-auto max-w-[820px]">
        <Link to="/" className="brio-btn-secondary">
          ← ClauseGraph
        </Link>

        <article className="mt-8 rounded-[24px] border-2 border-[#111111] bg-white p-6 shadow-[4px_4px_0_#111111] sm:p-10">
          <span
            aria-hidden="true"
            className="brio-sticker bg-[#8FE3B8]"
            style={{ ["--sticker-rot" as string]: "-2deg" }}
          >
            LEGAL NOTICE
          </span>
          <h1 className="font-display-lg mt-4 text-[#111111]">Privacy Notice</h1>
          <p className="type-label mt-2 text-[#4A4A4A]">Last updated: 25 July 2026</p>

          <div className="mt-8 space-y-6 text-[15.5px] leading-[1.65] text-[#111111]">
            <p>
              ClauseGraph (&quot;we&quot;, &quot;us&quot;) is the data controller for the personal data we collect when
              you use the Service. This notice explains what we collect, why, and your rights.
            </p>

            <h2 className="font-display text-[24px] uppercase text-[#111111]">1. Data we collect</h2>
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

            <h2 className="font-display text-[24px] uppercase text-[#111111]">2. Why we use it</h2>
            <ul className="list-disc pl-6 space-y-1.5">
              <li>To provide the Service (contract performance).</li>
              <li>To secure the Service and prevent fraud (legitimate interests).</li>
              <li>To improve the Service and diagnose issues (legitimate interests).</li>
              <li>To respond to support requests (contract performance).</li>
              <li>To comply with legal obligations (accounting, tax, response to authorities).</li>
            </ul>

            <h2 className="font-display text-[24px] uppercase text-[#111111]">3. Who we share it with</h2>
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

            <h2 className="font-display text-[24px] uppercase text-[#111111]">4. Retention</h2>
            <p>
              We keep account and workspace data for as long as your account is active and for a
              reasonable period after closure to comply with legal obligations. After that we delete
              or anonymize the data.
            </p>

            <h2 className="font-display text-[24px] uppercase text-[#111111]">5. International transfers</h2>
            <p>
              We may transfer data outside your country to our subprocessors. Where required we use
              standard contractual clauses or rely on adequacy decisions to protect it.
            </p>

            <h2 className="font-display text-[24px] uppercase text-[#111111]">6. Your rights</h2>
            <p>
              Depending on your jurisdiction you may have the right to access, correct, delete,
              restrict, port, or object to processing of your personal data, and to withdraw
              consent. To exercise these rights email{" "}
              <a href="mailto:privacy@clausegraph.app" className="font-semibold text-[#0B7A4B] underline">
                privacy@clausegraph.app
              </a>
              . We respond within one month. You may also lodge a complaint with your supervisory
              authority.
            </p>

            <h2 className="font-display text-[24px] uppercase text-[#111111]">7. Security</h2>
            <p>
              We use appropriate technical and organisational measures — encryption in transit,
              access controls, and audit logging — to protect your data.
            </p>

            <h2 className="font-display text-[24px] uppercase text-[#111111]">8. Cookies</h2>
            <p>
              We use essential cookies for authentication and session management. We do not use
              third-party advertising cookies.
            </p>

            <h2 className="font-display text-[24px] uppercase text-[#111111]">9. Contact</h2>
            <p>
              Questions:{" "}
              <a href="mailto:privacy@clausegraph.app" className="font-semibold text-[#0B7A4B] underline">
                privacy@clausegraph.app
              </a>
              .
            </p>
          </div>
        </article>

        <div className="mt-8 flex flex-wrap gap-6 text-[14px] font-semibold text-[#4A4A4A]">
          <Link to="/terms" className="hover:text-[#111111] hover:underline">Terms</Link>
          <Link to="/refund" className="hover:text-[#111111] hover:underline">Refunds</Link>
          <Link to="/" className="hover:text-[#111111] hover:underline">Home</Link>
        </div>
      </div>
    </main>
  );
}
