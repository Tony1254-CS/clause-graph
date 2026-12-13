import { useSuspenseQuery } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";
import { federalRegisterQuery } from "@/data/queries";

export function FederalRegisterFeed() {
  const { data } = useSuspenseQuery(federalRegisterQuery);
  const hasError = Boolean(data.error);
  const isEmpty = !hasError && data.results.length === 0;

  return (
    <section className="rounded-[24px] border border-[#DEDBD1] bg-[#FDF8EC] p-6">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="inline-block h-2 w-2 rounded-full bg-[#082738]" />
          <span className="text-xs font-medium text-[#082738]">
            Live · Federal Register
          </span>
        </div>
        <span className="font-mono text-xs text-[#082738]/60">
          federalregister.gov/api/v1
        </span>
      </header>

      {hasError && (
        <div className="rounded-[20px] bg-[#F4E5C3] p-5">
          <p className="text-xs font-medium text-[#082738]/75">
            Live feed unavailable
          </p>
          <p className="font-editorial mt-2 text-lg text-[#082738]">
            The Federal Register API didn&apos;t respond.
          </p>
          <p className="mt-1 text-sm leading-6 text-[#082738]/75">
            Curated ontology above is unaffected — try again in a moment.
          </p>
        </div>
      )}

      {isEmpty && (
        <div className="rounded-[20px] bg-[#EEEBE5] p-5">
          <p className="text-xs font-medium text-[#082738]/75">
            No filings today
          </p>
          <p className="font-editorial mt-2 text-lg text-[#082738]">
            The Federal Register returned no recent filings.
          </p>
          <p className="mt-1 text-sm leading-6 text-[#082738]/75">
            The curated ontology above is still available.
          </p>
        </div>
      )}

      <ul className="flex flex-col divide-y divide-[#DEDBD1]">
        {data.results.map((doc) => (
          <li key={doc.document_number} className="py-4">
            <a
              href={doc.html_url}
              target="_blank"
              rel="noopener noreferrer"
              className="group grid grid-cols-1 md:grid-cols-[110px_1fr_auto] items-start gap-2 md:gap-4"
            >
              <span className="font-mono text-xs text-[#082738]/65 pt-0.5">
                {doc.publication_date}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-medium leading-6 text-[#082738] group-hover:underline underline-offset-4">
                  {doc.title}
                </p>
                <p className="mt-1 text-xs text-[#082738]/65">
                  {doc.agencies?.map((a) => a.name).join(" · ") || "—"}
                  {doc.type ? ` · ${doc.type}` : ""}
                </p>
              </div>
              <ExternalLink
                className="mt-1 hidden h-4 w-4 text-[#082738]/60 transition-colors group-hover:text-[#082738] md:block"
                strokeWidth={1.75}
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
    <section className="rounded-[24px] border border-[#DEDBD1] bg-[#FDF8EC] p-6">
      <header className="mb-5 flex items-center gap-2.5">
        <span className="h-2 w-2 rounded-full bg-[#BDE1F5]" />
        <span className="text-xs font-medium text-[#082738]/70">
          Live · Federal Register · reading
        </span>
      </header>
      <div className="rounded-[20px] bg-[#EEEBE5] p-5">
        <p className="text-xs font-medium text-[#082738]/70">
          Fetching latest filings
        </p>
        <p className="font-editorial mt-2 text-lg text-[#082738]">
          Pulling the newest rulemaking activity from the Federal Register.
        </p>
        <p className="mt-1 text-sm leading-6 text-[#082738]/75">
          Five most recent documents will appear here as soon as the API responds.
        </p>
      </div>
    </section>
  );
}
