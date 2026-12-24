import { jsPDF } from "jspdf";

export interface DossierData {
  orgName?: string;
  totalValuation?: number;
  contractCount?: number;
  frameworkCount?: number;
  healthScore?: number;
  totalExposure?: number;
}

export function buildDossierSnapshot(data: DossierData, generatedAt = new Date().toISOString()) {
  const observed = (value: number | undefined) =>
    value !== undefined && Number.isFinite(value) && value >= 0 ? value : null;
  return {
    orgName: data.orgName || "Workspace",
    generatedAt,
    totalValuation: observed(data.totalValuation),
    contractCount: observed(data.contractCount),
    frameworkCount: observed(data.frameworkCount),
    healthScore: observed(data.healthScore),
    totalExposure: observed(data.totalExposure),
  };
}

export async function createDossierPdf(data: DossierData = {}) {
  const snapshot = buildDossierSnapshot(data);
  const canonical = JSON.stringify(snapshot);
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(canonical));
  const digest = Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  doc.setProperties({
    title: "ClauseGraph workspace snapshot",
    subject: canonical,
    keywords: `snapshot-sha256:${digest}`,
  });
  doc.setFillColor(253, 248, 236);
  doc.rect(0, 0, 210, 297, "F");
  doc.setFillColor(189, 225, 245);
  doc.rect(0, 0, 210, 42, "F");
  doc.setTextColor(8, 39, 56);
  doc.setFont("times", "normal");
  doc.setFontSize(23);
  doc.text("ClauseGraph workspace snapshot", 16, 21);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text("Operational data for review. Not a legal opinion or compliance certification.", 16, 31);
  doc.setFontSize(14);
  doc.text(doc.splitTextToSize(snapshot.orgName, 175), 16, 55);
  doc.setFontSize(9);
  doc.text(`Generated: ${snapshot.generatedAt}`, 16, 65);
  const money = (v: number | null) =>
    v === null
      ? "Not measured"
      : new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: "USD",
          maximumFractionDigits: 0,
        }).format(v);
  const rows = [
    [
      "Contracts in this workspace",
      snapshot.contractCount === null ? "Not measured" : String(snapshot.contractCount),
    ],
    ["Portfolio valuation", money(snapshot.totalValuation)],
    [
      "Regulations linked by stored clauses",
      snapshot.frameworkCount === null ? "Not measured" : String(snapshot.frameworkCount),
    ],
    ["Observed exposure", money(snapshot.totalExposure)],
    [
      "Observed review score",
      snapshot.healthScore === null ? "Not measured" : `${snapshot.healthScore}%`,
    ],
  ];
  let y = 81;
  for (const [label, value] of rows) {
    doc.setDrawColor(222, 219, 209);
    doc.line(16, y + 7, 194, y + 7);
    doc.text(label, 16, y);
    doc.setFont("helvetica", "bold");
    doc.text(value, 192, y, { align: "right" });
    doc.setFont("helvetica", "normal");
    y += 15;
  }
  doc.text(
    doc.splitTextToSize(
      "Missing measurements remain unmeasured. This export contains no inferred legal findings, sample exposures, or claims that a document has passed legal review.",
      176,
    ),
    16,
    165,
  );
  doc.setFontSize(9);
  doc.text("SHA-256 of the snapshot data below (integrity only)", 16, 190);
  doc.setFontSize(7);
  doc.text(digest, 16, 198);
  doc.text(doc.splitTextToSize(canonical, 176), 16, 211);
  doc.setFontSize(8);
  doc.text("A checksum is not a digital signature or an independent audit attestation.", 16, 267);
  doc.text("ClauseGraph | Workspace-scoped operational snapshot", 16, 282);
  return { doc, snapshot, digest };
}

export async function generateExecutiveComplianceDossier(data: DossierData = {}) {
  const { doc } = await createDossierPdf(data);
  const filename = `ClauseGraph_Workspace_Snapshot_${Date.now()}.pdf`;
  doc.save(filename);
  return filename;
}
