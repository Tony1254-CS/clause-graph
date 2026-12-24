import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { toast } from "sonner";
export interface RedlineItem {
  id: string;
  contractTitle: string;
  counterparty: string;
  contractId: string;
  clauseReference: string;
  repealedAct: string;
  enactedAct: string;
  exposureAmount: string;
  originalClause: string;
  proposedRedline: string;
  legalRationale: string;
}
export const DEFAULT_REDLINE_ITEM: RedlineItem = {
  id: "illustrative-notice-template",
  contractTitle: "Illustrative services agreement",
  counterparty: "Example parties",
  contractId: "TEMPLATE",
  clauseReference: "Incident notice",
  repealedAct: "Original sample",
  enactedAct: "Proposed sample",
  exposureAmount: "Not assessed",
  originalClause: "The vendor shall notify the customer of an incident within 48 hours.",
  proposedRedline: "The vendor shall notify the customer of an incident within 24 hours.",
  legalRationale:
    "Illustrative drafting example only. Applicable law, the actual agreement and commercial terms require independent review.",
};
interface RedlineDiffModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item?: RedlineItem;
  /** Reserved for a future persisted review workflow; this preview never invokes it. */
  onApproved?: (item: RedlineItem) => void;
}
export function RedlineDiffModal({
  open,
  onOpenChange,
  item = DEFAULT_REDLINE_ITEM,
}: RedlineDiffModalProps) {
  const [busy, setBusy] = useState(false);
  async function download() {
    setBusy(true);
    try {
      const text = `DRAFT ONLY - NOT SIGNED OR MERGED\nContract reference: ${item.contractTitle} (${item.contractId})\nParties: ${item.counterparty}\n\nOriginal wording:\n${item.originalClause}\n\nProposed draft:\n${item.proposedRedline}\n\nReview notes:\n${item.legalRationale}\n\nNo contract has been changed and no signature has been applied.\n`;
      const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
      const digest = Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join(
        "",
      );
      const url = URL.createObjectURL(
        new Blob(
          [
            text +
              `\nSHA-256 of the draft text above: ${digest}\nIntegrity checksum only, not a signature or legal attestation.\n`,
          ],
          { type: "text/plain;charset=utf-8" },
        ),
      );
      const a = document.createElement("a");
      a.href = url;
      a.download = "ClauseGraph_Draft_For_Review.txt";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast.success("Draft downloaded. No contract was changed.");
    } catch {
      toast.error("Could not export the draft.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto rounded-[32px] bg-cream p-6 text-navy sm:p-8">
        <DialogHeader>
          <DialogTitle className="font-editorial text-2xl">Redline draft preview</DialogTitle>
          <DialogDescription>
            This panel does not merge, sign or approve contracts. Use the Review Queue for recorded
            human decisions.
          </DialogDescription>
        </DialogHeader>
        {item.id === DEFAULT_REDLINE_ITEM.id && (
          <p className="rounded-2xl bg-sand p-4 text-sm">
            Illustrative example only. This wording was not extracted from your contracts and is not
            a statement of current law.
          </p>
        )}
        <h3 className="font-medium">{item.contractTitle}</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <section className="rounded-3xl bg-field p-4">
            <h4 className="mb-3 font-medium">Original wording</h4>
            <p className="whitespace-pre-wrap text-sm">{item.originalClause}</p>
          </section>
          <section className="rounded-3xl bg-mint p-4">
            <h4 className="mb-3 font-medium">Proposed draft</h4>
            <p className="whitespace-pre-wrap text-sm">{item.proposedRedline}</p>
          </section>
        </div>
        <p className="text-sm">{item.legalRationale}</p>
        <div className="flex flex-wrap gap-3">
          <button
            className="coastal-pill-outline"
            onClick={() =>
              navigator.clipboard
                .writeText(item.proposedRedline)
                .then(() => toast.success("Draft wording copied."))
                .catch(() => toast.error("Select and copy the draft wording."))
            }
          >
            Copy draft
          </button>
          <button className="coastal-pill-btn" disabled={busy} onClick={download}>
            {busy ? "Preparing draft..." : "Download draft for review"}
          </button>
          <button className="coastal-pill-outline" onClick={() => onOpenChange(false)}>
            Close
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
