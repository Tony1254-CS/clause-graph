import { jsPDF } from "jspdf";
import type { Severity } from "./simulate-types";

export type DossierFinding = {
  contractName: string;
  counterparty: string;
  value: number;
  severity: Severity;
  clause?: string;
  suggestedWording: string;
};

export type DossierData = {
  orgName: string;
  contractCount: number;
  totalValuation: number;
  frameworkCount: number;
  /** Findings of the latest simulation. Empty when none has been run. */
  findings: DossierFinding[];
  checkedOn?: string;
};

const LEFT = 15;
const WIDTH = 180;
const PAGE_END = 272;
const NAVY: [number, number, number] = [8, 39, 56];
const MUTED: [number, number, number] = [90, 104, 114];

const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
const longDate = (d: Date) =>
  d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

/** Builds a PDF from the workspace's own contracts and latest simulation. */
export function buildComplianceDossier(data: DossierData): jsPDF {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  let y = 20;

  // jsPDF's built-in fonts only cover Latin text.
  const clean = (text: string) =>
    text
      .replace(/[‘’]/g, "'")
      .replace(/[“”]/g, '"')
      .replace(/[\u2010-\u2015]/g, "-")
      .replace(/[^\x20-\x7e\u00a0-\u00ff]/g, " ");
  const write = (
    text: string,
    size: number,
    opts: { bold?: boolean; color?: [number, number, number]; gap?: number } = {},
  ) => {
    doc.setFont("helvetica", opts.bold ? "bold" : "normal");
    doc.setFontSize(size);
    doc.setTextColor(...(opts.color ?? NAVY));
    const lineHeight = size * 0.46;
    for (const line of doc.splitTextToSize(clean(text), WIDTH) as string[]) {
      if (y + lineHeight > PAGE_END) {
        doc.addPage();
        y = 20;
      }
      doc.text(line, LEFT, y);
      y += lineHeight;
    }
    y += opts.gap ?? 2;
  };

  write("Contract risk report", 20, { bold: true, gap: 1 });
  write(`${data.orgName} | ${longDate(new Date())}`, 10, { color: MUTED, gap: 8 });

  const atRisk = data.findings.reduce((sum, f) => sum + f.value, 0);
  write(
    `${data.contractCount} contracts worth ${usd(data.totalValuation)}, checked against ${data.frameworkCount} laws.`,
    11,
  );
  if (!data.checkedOn) {
    write("No simulation has been run yet, so there are no findings to report.", 11);
  } else if (data.findings.length === 0) {
    write(`The simulation of ${longDate(new Date(data.checkedOn))} found no contract at risk.`, 11);
  } else {
    write(
      `The simulation of ${longDate(new Date(data.checkedOn))} found ${data.findings.length} of them at risk, worth ${usd(atRisk)}.`,
      11,
      { gap: 8 },
    );
    for (const f of data.findings) {
      write(`${f.contractName} (${f.counterparty})`, 12, { bold: true, gap: 0.5 });
      write(`${f.severity.toUpperCase()} risk | ${usd(f.value)}`, 9, { color: MUTED });
      if (f.clause) write(`Clause: "${f.clause}"`, 10);
      write(`Suggested wording: ${f.suggestedWording}`, 10, { gap: 7 });
    }
  }
  write(
    "Drafted by software from the stored contract text. A lawyer should review it before use.",
    8,
    {
      color: MUTED,
    },
  );

  const pages = doc.getNumberOfPages();
  for (let page = 1; page <= pages; page++) {
    doc.setPage(page);
    doc.setFontSize(8);
    doc.setTextColor(...MUTED);
    doc.text(`ClauseGraph | Page ${page} of ${pages}`, LEFT, 287);
  }

  return doc;
}

export function generateExecutiveComplianceDossier(data: DossierData): string {
  const doc = buildComplianceDossier(data);
  const filename = `ClauseGraph_Risk_Report_${new Date().toISOString().slice(0, 10)}.pdf`;
  doc.save(filename);
  return filename;
}
