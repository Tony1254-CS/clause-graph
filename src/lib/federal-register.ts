/**
 * Reads official notices from the U.S. Federal Register's public API.
 * Each watch ties one kind of notice to one law in the knowledge graph.
 */
import type { DiscoveredCandidateUpdate } from "./document-update.types";

export const FEDERAL_REGISTER_SOURCE_ID = "SRC-US-FEDREG";
const API_URL = "https://www.federalregister.gov/api/v1/documents.json";

type Watch = { regulationId: string; term: string; agency: string; titleMustInclude: string[] };

const WATCHES: Watch[] = [
  {
    regulationId: "REG-US-S301-BD-2026",
    term: '"Section 301" "of Bangladesh"',
    agency: "trade-representative-office-of-united-states",
    titleMustInclude: ["Section 301", "of Bangladesh"],
  },
];

export type FederalRegisterDocument = {
  document_number: string;
  title: string;
  abstract: string | null;
  publication_date: string;
  html_url: string;
  action: string | null;
  dates: string | null;
};

/** Newest document whose title contains every required phrase. The API matches loosely. */
export function pickLatestMatch(
  documents: FederalRegisterDocument[],
  titleMustInclude: string[],
): FederalRegisterDocument | undefined {
  return documents
    .filter((d) => d.abstract && titleMustInclude.every((phrase) => d.title.includes(phrase)))
    .sort((a, b) => b.publication_date.localeCompare(a.publication_date))[0];
}

export async function fetchFederalRegisterUpdates(
  currentObligations: (regulationId: string) => Promise<string[] | null>,
) {
  const candidates: { candidate: DiscoveredCandidateUpdate; bytes: number }[] = [];
  let documentsChecked = 0;

  for (const watch of WATCHES) {
    const obligations = await currentObligations(watch.regulationId);
    if (!obligations) continue; // This workspace does not track the law.

    const params = new URLSearchParams({
      "conditions[term]": watch.term,
      "conditions[agencies][]": watch.agency,
      order: "newest",
      per_page: "40",
    });
    for (const field of [
      "document_number",
      "title",
      "abstract",
      "publication_date",
      "html_url",
      "action",
      "dates",
    ]) {
      params.append("fields[]", field);
    }
    const res = await fetch(`${API_URL}?${params}`, { signal: AbortSignal.timeout(15_000) });
    if (!res.ok) {
      const error = new Error(`Federal Register returned HTTP ${res.status}`) as Error & {
        status?: number;
      };
      error.status = res.status;
      throw error;
    }
    const body = await res.text();
    const documents = (JSON.parse(body) as { results?: FederalRegisterDocument[] }).results ?? [];
    documentsChecked += documents.length;

    const match = pickLatestMatch(documents, watch.titleMustInclude);
    if (!match) continue;
    candidates.push({
      bytes: Buffer.byteLength(body),
      candidate: {
        regulationId: watch.regulationId,
        sourceId: FEDERAL_REGISTER_SOURCE_ID,
        versionTag: `FR Doc. ${match.document_number}`,
        title: match.title,
        summary: [match.abstract, match.dates].filter(Boolean).join("\n\n"),
        obligations,
        rawContent: JSON.stringify(match),
        officialUrl: match.html_url,
        publicationDate: match.publication_date,
        effectiveDate: "", // A notice is not in force until its own date says so.
        amendmentRelationship: match.action ?? "New official notice",
      },
    });
  }
  return { candidates, documentsChecked };
}
