import { useSuspenseQuery } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";
import { federalRegisterQuery } from "@/data/queries";

export function FederalRegisterFeed() {
  const { data } = useSuspenseQuery(federalRegisterQuery);
  const hasError = Boolean(data.error);
  const isEmpty = !hasError && data.results.length === 0;

  return (
    <section
      className="glass-panel p-6"
    >
      <header className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2.5">
          <span className="inline-block h-2.5 w-2.5 rounded-full border border-[#111111] bg-[#0B7A4B]" />
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#0B7A4B]">
            LIVE · Federal Register
          </span>
        </div>
        <span className="font-mono text-[10px] font-semibold text-[#4A4A4A]">
          federalregister.gov/api/v1
        </span>
      </header>

      {hasError && (
        <div className="rounded-[18px] border-2 border-[#111111] bg-[#FBF6E6] p-5">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#D9391E]">
            Live feed unavailable
          </p>
          <p className="mt-2 font-display text-lg uppercase text-[#111111]">
            The Federal Register API didn't respond.
          </p>
          <p className="mt-1.5 text-sm leading-[1.55] text-[#4A4A4A]">
            Curated ontology above is unaffected — try again in a moment.
          </p>
        </div>
      )}

      {isEmpty && (
        <div className="rounded-[18px] border-2 border-[#111111] bg-[#FBF6E6] p-5">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#4A4A4A]">
            No filings today
          </p>
          <p className="mt-2 font-display text-lg uppercase text-[#111111]">
            The Federal Register returned no recent filings.
          </p>
          <p className="mt-1.5 text-sm leading-[1.55] text-[#4A4A4A]">
            The curated ontology above is still available.
          </p>
        </div>
      )}

      <ul className="flex flex-col divide-y-2 divide-[#111111]/15">
        {data.results.map((doc) => (
          <li key={doc.document_number} className="py-4">
            <a
              href={doc.html_url}
              target="_blank"
              rel="noopener noreferrer"
              className="group grid grid-cols-1 md:grid-cols-[110px_1fr_auto] items-start gap-2 md:gap-4"
            >
              <span className="font-mono text-[11px] font-bold text-[#4A4A4A] pt-0.5">
                {doc.publication_date}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold leading-[1.5] text-[#111111] transition-colors group-hover:text-[#0B7A4B]">
                  {doc.title}
                </p>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#4A4A4A]">
                  {doc.agencies?.map((a) => a.name).join(" · ") || "—"}
                  {doc.type ? ` · ${doc.type}` : ""}
                </p>
              </div>
              <ExternalLink
                className="mt-1 hidden h-4 w-4 text-[#111111] transition-colors group-hover:text-[#0B7A4B] md:block"
                strokeWidth={2}
              />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function FederalRegisterFeedSkeleton() {
  return (
    <section className="brio-card p-6">
      <header className="flex items-center gap-2.5 mb-5">
        <span className="h-2.5 w-2.5 rounded-full border border-[#111111] bg-[#FFF08A]" />
        <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#4A4A4A]">
          LIVE · Federal Register · reading
        </span>
      </header>
      <div className="rounded-[18px] border-2 border-[#111111] bg-[#FBF6E6] p-5">
        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#4A4A4A]">
          Fetching latest filings
        </p>
        <p className="mt-2 font-display text-lg uppercase text-[#111111]">
          Pulling the newest rulemaking activity from the Federal Register.
        </p>
        <p className="mt-1.5 text-sm leading-[1.55] text-[#4A4A4A]">
          Five most recent documents will appear here as soon as the API responds.
        </p>
      </div>
    </section>
  );
}

