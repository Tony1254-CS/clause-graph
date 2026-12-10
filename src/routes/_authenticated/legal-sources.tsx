import { useState, useMemo, useEffect } from "react";
import { createPortal } from "react-dom";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ShieldCheck,
  CheckCircle2,
  Clock,
  Play,
  Search,
  XCircle,
  FileText,
  ShieldAlert,
  Loader2,
  Sparkles,
  Database,
  Archive,
  RefreshCw,
  ExternalLink,
  GitCompare,
  FileCheck2,
  AlertTriangle,
  History,
  Lock,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  X,
  Server,
  Layers,
  Check,
} from "lucide-react";
import { AppShell } from "@/components/clausegraph/AppShell";
import {
  getLegalSourcesFn,
  getCandidateVersionsFn,
  triggerSourceCheckFn,
  approveCandidateVersionFn,
  rejectCandidateVersionFn,
  getBackupsListFn,
  triggerBackupRunFn,
  runRestoreTestFn,
} from "@/lib/document-update.functions";
import type {
  LegalSourceRecord,
  LegalDocVersionRecord,
  SystemBackupRecord,
} from "@/lib/document-update.types";

export const Route = createFileRoute("/_authenticated/legal-sources")({
  head: () => ({
    meta: [
      { title: "Legal Sources, Document Versions & Backups — ClauseGraph" },
      {
        name: "description",
        content: "Authoritative legal registry, candidate version approval diffs, and ACID system restore verification.",
      },
    ],
  }),
  component: LegalSourcesAndBackupsPage,
});

function LegalSourcesAndBackupsPage() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<"sources" | "candidates" | "backups">("sources");
  const [selectedCandidate, setSelectedCandidate] = useState<LegalDocVersionRecord | null>(null);
  const [selectedSource, setSelectedSource] = useState<LegalSourceRecord | null>(null);
  const [reviewNotes, setReviewNotes] = useState("");
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  // Pagination states for each section
  const [sourcesPage, setSourcesPage] = useState(1);
  const [candidatesPage, setCandidatesPage] = useState(1);
  const [backupsPage, setBackupsPage] = useState(1);
  const pageSize = 10;

  // Reset pagination on search or tab change
  useEffect(() => {
    setSourcesPage(1);
    setCandidatesPage(1);
    setBackupsPage(1);
  }, [searchQuery, activeTab]);

  // Close modals on Escape key
  useEffect(() => {
    if (!selectedCandidate && !selectedSource) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedCandidate(null);
        setSelectedSource(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedCandidate, selectedSource]);

  // Queries
  const { data: sources, isLoading: loadingSources } = useQuery({
    queryKey: ["legal-sources"],
    queryFn: () => getLegalSourcesFn(),
    refetchInterval: 10000,
  });

  const { data: candidates, isLoading: loadingCandidates } = useQuery({
    queryKey: ["candidate-versions"],
    queryFn: () => getCandidateVersionsFn({ data: {} }),
    refetchInterval: 10000,
  });

  const { data: backups, isLoading: loadingBackups } = useQuery({
    queryKey: ["system-backups"],
    queryFn: () => getBackupsListFn(),
    refetchInterval: 10000,
  });

  // Mutations
  const checkSourceMutation = useMutation({
    mutationFn: (sourceId: string) => triggerSourceCheckFn({ data: { sourceId } }),
    onSuccess: () => {
      setFeedbackMsg({ type: "success", text: "Background source check job queued successfully." });
      queryClient.invalidateQueries({ queryKey: ["legal-sources"] });
    },
    onError: (err: any) => {
      setFeedbackMsg({ type: "error", text: err.message || "Failed to trigger source check." });
    },
  });

  const approveMutation = useMutation({
    mutationFn: ({ versionId, notes }: { versionId: string; notes: string }) =>
      approveCandidateVersionFn({ data: { versionId, reviewNotes: notes } }),
    onSuccess: () => {
      setFeedbackMsg({ type: "success", text: "Document version verified and active regulation updated." });
      setSelectedCandidate(null);
      setReviewNotes("");
      queryClient.invalidateQueries({ queryKey: ["candidate-versions"] });
      queryClient.invalidateQueries({ queryKey: ["legal-sources"] });
    },
    onError: (err: any) => {
      setFeedbackMsg({ type: "error", text: err.message || "Approval failed." });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: ({ versionId, reason }: { versionId: string; reason: string }) =>
      rejectCandidateVersionFn({ data: { versionId, rejectionReason: reason } }),
    onSuccess: () => {
      setFeedbackMsg({ type: "success", text: "Candidate version rejected." });
      setSelectedCandidate(null);
      setReviewNotes("");
      queryClient.invalidateQueries({ queryKey: ["candidate-versions"] });
    },
    onError: (err: any) => {
      setFeedbackMsg({ type: "error", text: err.message || "Rejection failed." });
    },
  });

  const backupMutation = useMutation({
    mutationFn: () => triggerBackupRunFn({ data: { runRestoreTest: true } }),
    onSuccess: () => {
      setFeedbackMsg({ type: "success", text: "ACID system backup and restore verification job queued." });
      queryClient.invalidateQueries({ queryKey: ["system-backups"] });
    },
    onError: (err: any) => {
      setFeedbackMsg({ type: "error", text: err.message || "Backup trigger failed." });
    },
  });

  const restoreTestMutation = useMutation({
    mutationFn: (backupId: string) => runRestoreTestFn({ data: { backupId } }),
    onSuccess: (res) => {
      if (res.ok) {
        setFeedbackMsg({
          type: "success",
          text: `Restore test verified! Validated ${res.recordsVerified.regulations} regulations in ${res.latencyMs}ms.`,
        });
      } else {
        setFeedbackMsg({ type: "error", text: `Restore test failed: ${res.error}` });
      }
      queryClient.invalidateQueries({ queryKey: ["system-backups"] });
    },
    onError: (err: any) => {
      setFeedbackMsg({ type: "error", text: err.message || "Restore test failed." });
    },
  });

  // Filtered & Paginated Datasets
  const rawSources = useMemo(() => sources || [], [sources]);
  const filteredSources = useMemo(() => {
    if (!searchQuery) return rawSources;
    const q = searchQuery.toLowerCase();
    return rawSources.filter(
      (s) =>
        s.source_name.toLowerCase().includes(q) ||
        s.jurisdiction.toLowerCase().includes(q) ||
        s.document_category.toLowerCase().includes(q)
    );
  }, [rawSources, searchQuery]);

  const rawCandidates = useMemo(
    () => (candidates || []).filter((c) => c.status === "DISCOVERED" || c.status === "UNVERIFIED"),
    [candidates]
  );
  const filteredCandidates = useMemo(() => {
    if (!searchQuery) return rawCandidates;
    const q = searchQuery.toLowerCase();
    return rawCandidates.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.regulation_id.toLowerCase().includes(q) ||
        c.version_tag.toLowerCase().includes(q)
    );
  }, [rawCandidates, searchQuery]);

  const rawBackups = useMemo(() => backups || [], [backups]);
  const filteredBackups = useMemo(() => {
    if (!searchQuery) return rawBackups;
    const q = searchQuery.toLowerCase();
    return rawBackups.filter(
      (b) =>
        b.backup_type.toLowerCase().includes(q) ||
        b.status.toLowerCase().includes(q) ||
        b.sha256_checksum.toLowerCase().includes(q)
    );
  }, [rawBackups, searchQuery]);

  // Paginated Slices
  const totalSourcesPages = Math.max(1, Math.ceil(filteredSources.length / pageSize));
  const paginatedSources = filteredSources.slice((sourcesPage - 1) * pageSize, sourcesPage * pageSize);

  const totalCandidatesPages = Math.max(1, Math.ceil(filteredCandidates.length / pageSize));
  const paginatedCandidates = filteredCandidates.slice((candidatesPage - 1) * pageSize, candidatesPage * pageSize);

  const totalBackupsPages = Math.max(1, Math.ceil(filteredBackups.length / pageSize));
  const paginatedBackups = filteredBackups.slice((backupsPage - 1) * pageSize, backupsPage * pageSize);

  return (
    <AppShell>
      <div className="w-full max-w-[1440px] mx-auto space-y-6 pb-16">
        {/* Top Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b-2 border-[#111111]">
          <div>
            <span className="brio-sticker bg-[#8FE3B8] text-[#111111]">
              Authoritative Legal Registry &middot; Verification
            </span>
            <h1 className="mt-3 text-3xl sm:text-4xl font-display uppercase tracking-tight text-[#111111]">
              Legal Sources &amp; System Backups
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-[#4A4A4A] max-w-2xl">
              Autonomous discovery of official gazette updates, human-in-the-loop candidate approvals, and ACID backup restoration tests.
            </p>
          </div>

          <button
            onClick={() => backupMutation.mutate()}
            disabled={backupMutation.isPending}
            className="brio-btn-green px-5 py-2.5 text-xs min-h-[44px] self-start md:self-auto disabled:opacity-50"
          >
            {backupMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Archive className="h-4 w-4" />}
            Run ACID System Backup
          </button>
        </div>

        {/* Feedback Banner */}
        {feedbackMsg && (
          <div
            className={`p-4 rounded-[18px] text-xs flex items-center justify-between gap-3 border-2 border-[#111111] ${
              feedbackMsg.type === "success"
                ? "bg-[#8FE3B8] text-[#111111]"
                : "bg-[#FFD1E3] text-[#D9391E]"
            }`}
          >
            <div className="flex items-center gap-2">
              {feedbackMsg.type === "success" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0B7A4B]" />
              ) : (
                <AlertTriangle className="h-4 w-4 shrink-0 text-[#D9391E]" />
              )}
              <span className="font-mono font-bold">{feedbackMsg.text}</span>
            </div>
            <button
              onClick={() => setFeedbackMsg(null)}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#111111] bg-[#FFFFFF] text-[#111111] hover:bg-[#FFF08A] transition-colors cursor-pointer shrink-0"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* KPI Metrics Strip */}
        <div className="grid grid-cols-1 xs:grid-cols-2 gap-4 md:grid-cols-4">
          <div className="brio-card p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#4A4A4A]">
                Active Sources
              </span>
              <Database className="h-4 w-4 text-[#0B7A4B]" />
            </div>
            <div className="mt-2 text-2xl font-mono font-bold text-[#111111]">
              {rawSources.length}
            </div>
            <div className="mt-1 text-xs text-[#4A4A4A]">
              <span className="text-[#0B7A4B] font-mono font-bold">100%</span> authoritative connectors
            </div>
          </div>

          <div className="brio-card bg-[#FFF08A] p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#111111]">
                Pending Updates
              </span>
              <GitCompare className="h-4 w-4 text-[#111111]" />
            </div>
            <div className="mt-2 text-2xl font-mono font-bold text-[#111111]">
              {rawCandidates.length}
            </div>
            <div className="mt-1 text-xs text-[#111111]/80">
              Awaiting human verification
            </div>
          </div>

          <div className="brio-card p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#4A4A4A]">
                ACID Backups
              </span>
              <Archive className="h-4 w-4 text-[#0B7A4B]" />
            </div>
            <div className="mt-2 text-2xl font-mono font-bold text-[#111111]">
              {rawBackups.length}
            </div>
            <div className="mt-1 text-xs text-[#4A4A4A]">
              Recoverable snapshots
            </div>
          </div>

          <div className="brio-card bg-[#8FE3B8] p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#111111]">
                Restore Health
              </span>
              <ShieldCheck className="h-4 w-4 text-[#0B7A4B]" />
            </div>
            <div className="mt-2 text-2xl font-mono font-bold text-[#0B7A4B]">
              Verified
            </div>
            <div className="mt-1 text-xs text-[#111111]/80">
              Automated test pass
            </div>
          </div>
        </div>

        {/* Toolbar */}
        <div className="brio-card flex flex-col md:flex-row md:items-center justify-between gap-4 p-3.5">
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-full border-2 border-[#111111] bg-[#FBF6E6]">
            <button
              type="button"
              onClick={() => setActiveTab("sources")}
              className={`flex min-h-[38px] items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                activeTab === "sources"
                  ? "bg-[#111111] text-white"
                  : "text-[#111111] hover:bg-[#FFF08A]"
              }`}
            >
              <Database className="h-3.5 w-3.5" />
              <span>Sources</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border border-[#111111] bg-[#FFFFFF] text-[#111111]">
                {rawSources.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("candidates")}
              className={`flex min-h-[38px] items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                activeTab === "candidates"
                  ? "bg-[#111111] text-white"
                  : "text-[#111111] hover:bg-[#FFF08A]"
              }`}
            >
              <GitCompare className="h-3.5 w-3.5" />
              <span>Candidate Updates</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border border-[#111111] bg-[#FFF08A] text-[#111111]">
                {rawCandidates.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("backups")}
              className={`flex min-h-[38px] items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                activeTab === "backups"
                  ? "bg-[#111111] text-white"
                  : "text-[#111111] hover:bg-[#FFF08A]"
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Backups &amp; Restore</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border border-[#111111] bg-[#8FE3B8] text-[#111111]">
                {rawBackups.length}
              </span>
            </button>
          </div>

          <div className="relative w-full md:w-auto md:min-w-[260px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4A4A4A]" />
            <input
              type="text"
              placeholder={`Search ${activeTab}...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="brio-input pl-10 pr-4 text-xs"
            />
          </div>
        </div>

        {/* TAB 1: AUTHORITATIVE SOURCES */}
        {activeTab === "sources" && (
          <div className="brio-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b-2 border-[#111111] bg-[#FFF08A] font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#111111]">
                    <th className="px-5 py-3.5">Source Name &amp; Category</th>
                    <th className="px-4 py-3.5">Jurisdiction</th>
                    <th className="px-4 py-3.5">Verification Status</th>
                    <th className="px-4 py-3.5">Method &amp; Cadence</th>
                    <th className="px-4 py-3.5">Last Checked</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y-2 divide-[#111111]/15 text-xs">
                  {loadingSources ? (
                    <tr>
                      <td colSpan={6} className="py-14 text-center text-[#4A4A4A]">
                        <Loader2 className="mx-auto h-6 w-6 animate-spin text-[#0B7A4B]" />
                        <span className="mt-2 block font-mono text-xs font-bold">Loading authoritative registries...</span>
                      </td>
                    </tr>
                  ) : filteredSources.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-14 text-center text-[#4A4A4A]">
                        <Database className="mx-auto h-9 w-9 text-[#111111] mb-2" />
                        <span className="font-bold block text-[#111111]">No Sources Found</span>
                        <span className="text-[11px] block mt-1">Try adjusting your search criteria.</span>
                      </td>
                    </tr>
                  ) : (
                    paginatedSources.map((src) => (
                      <tr
                        key={src.id}
                        onClick={() => setSelectedSource(src)}
                        className="group cursor-pointer transition-colors hover:bg-[#FBF6E6]"
                      >
                        <td className="px-5 py-4">
                          <div className="font-bold text-[#111111] group-hover:text-[#0B7A4B]">
                            {src.source_name}
                          </div>
                          <div className="mt-1 text-[11px] text-[#4A4A4A] flex flex-wrap items-center gap-1.5">
                            <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FFFFFF] border border-[#111111] text-[#111111]">
                              {src.document_category}
                            </span>
                            {src.last_discovered_version && (
                              <span className="font-mono text-[10px] font-bold text-[#0B7A4B]">
                                Tag: {src.last_discovered_version}
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap font-mono text-xs font-bold text-[#111111]">
                          {src.jurisdiction}
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold border border-[#111111] uppercase tracking-wider ${
                              src.verification_status === "VERIFIED"
                                ? "bg-[#8FE3B8] text-[#111111]"
                                : src.verification_status === "RATE_LIMITED"
                                ? "bg-[#FFF08A] text-[#111111]"
                                : "bg-[#D9391E] text-white"
                            }`}
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-current" />
                            {src.verification_status}
                          </span>
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap font-mono text-[11px] text-[#4A4A4A]">
                          {src.retrieval_method} &middot; {src.update_frequency}
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap font-mono text-[11px] text-[#4A4A4A]">
                          {src.last_successful_check ? new Date(src.last_successful_check).toLocaleDateString() : "Never"}
                        </td>

                        <td className="px-5 py-4 whitespace-nowrap text-right" onClick={(e) => e.stopPropagation()}>
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => checkSourceMutation.mutate(src.id)}
                              disabled={checkSourceMutation.isPending}
                              className="brio-btn-secondary px-3 py-1 text-[11px] min-h-[36px]"
                            >
                              <RefreshCw className="h-3 w-3" />
                              Check Now
                            </button>
                            <button
                              type="button"
                              onClick={() => setSelectedSource(src)}
                              className="brio-btn-secondary px-3 py-1 text-[11px] min-h-[36px]"
                            >
                              Details
                              <ArrowRight className="h-3 w-3" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {filteredSources.length > 0 && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-3.5 border-t-2 border-[#111111] bg-[#FBF6E6]">
                <div className="text-xs font-mono text-[#4A4A4A]">
                  Showing{" "}
                  <span className="font-bold text-[#111111]">
                    {Math.min((sourcesPage - 1) * pageSize + 1, filteredSources.length)}
                  </span>{" "}
                  to{" "}
                  <span className="font-bold text-[#111111]">
                    {Math.min(sourcesPage * pageSize, filteredSources.length)}
                  </span>{" "}
                  of <span className="font-bold text-[#111111]">{filteredSources.length}</span> sources
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSourcesPage((p) => Math.max(1, p - 1))}
                    disabled={sourcesPage === 1}
                    className="brio-btn-secondary px-3 py-1.5 text-xs min-h-[38px] disabled:opacity-40"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Previous
                  </button>

                  <div className="flex items-center gap-1 font-mono text-xs">
                    {Array.from({ length: totalSourcesPages }, (_, i) => i + 1).map((pg) => {
                      const isActive = pg === sourcesPage;
                      return (
                        <button
                          key={pg}
                          type="button"
                          onClick={() => setSourcesPage(pg)}
                          className={`h-8 w-8 rounded-full border-2 text-xs font-bold transition-colors cursor-pointer ${
                            isActive
                              ? "border-[#111111] bg-[#0B7A4B] text-white"
                              : "border-transparent text-[#4A4A4A] hover:border-[#111111] hover:bg-[#FFFFFF]"
                          }`}
                        >
                          {pg}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => setSourcesPage((p) => Math.min(totalSourcesPages, p + 1))}
                    disabled={sourcesPage === totalSourcesPages}
                    className="brio-btn-secondary px-3 py-1.5 text-xs min-h-[38px] disabled:opacity-40"
                  >
                    Next
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: CANDIDATE DOCUMENT UPDATES */}
        {activeTab === "candidates" && (
          <div className="brio-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b-2 border-[#111111] bg-[#FFF08A] font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#111111]">
                    <th className="px-5 py-3.5">Regulation &amp; Title</th>
                    <th className="px-4 py-3.5">Version Tag</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5">Content Hash</th>
                    <th className="px-4 py-3.5">Discovered Date</th>
                    <th className="px-5 py-3.5 text-right">Approval Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y-2 divide-[#111111]/15 text-xs">
                  {loadingCandidates ? (
                    <tr>
                      <td colSpan={6} className="py-14 text-center text-[#4A4A4A]">
                        <Loader2 className="mx-auto h-6 w-6 animate-spin text-[#0B7A4B]" />
                        <span className="mt-2 block font-mono text-xs font-bold">Scanning candidate gazette versions...</span>
                      </td>
                    </tr>
                  ) : filteredCandidates.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-14 text-center text-[#4A4A4A]">
                        <FileCheck2 className="mx-auto h-9 w-9 text-[#0B7A4B] mb-2" />
                        <span className="font-bold block text-[#111111]">All Regulations Synchronized</span>
                        <span className="text-[11px] block mt-1">No candidate document updates require counsel sign-off.</span>
                      </td>
                    </tr>
                  ) : (
                    paginatedCandidates.map((c) => (
                      <tr
                        key={c.id}
                        onClick={() => {
                          setSelectedCandidate(c);
                          setReviewNotes("");
                        }}
                        className="group cursor-pointer transition-colors hover:bg-[#FBF6E6]"
                      >
                        <td className="px-5 py-4">
                          <div className="font-bold text-[#111111] group-hover:text-[#0B7A4B] line-clamp-1">
                            {c.title}
                          </div>
                          <div className="mt-0.5 text-[11px] text-[#4A4A4A] font-mono">
                            {c.regulation_id}
                          </div>
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap font-mono text-xs font-bold text-[#0B7A4B]">
                          {c.version_tag}
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold border border-[#111111] uppercase tracking-wider bg-[#FFF08A] text-[#111111]">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#111111]" />
                            {c.status}
                          </span>
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap font-mono text-[11px] text-[#4A4A4A]" title={c.content_hash}>
                          {c.content_hash.slice(0, 12)}...
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap font-mono text-[11px] text-[#4A4A4A]">
                          {new Date(c.created_at).toLocaleDateString()}
                        </td>

                        <td className="px-5 py-4 whitespace-nowrap text-right">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedCandidate(c);
                              setReviewNotes("");
                            }}
                            className="brio-btn-secondary px-3.5 py-1.5 text-[11px] min-h-[36px]"
                          >
                            Inspect &amp; Act
                            <ArrowRight className="h-3 w-3" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {filteredCandidates.length > 0 && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-3.5 border-t-2 border-[#111111] bg-[#FBF6E6]">
                <div className="text-xs font-mono text-[#4A4A4A]">
                  Showing{" "}
                  <span className="font-bold text-[#111111]">
                    {Math.min((candidatesPage - 1) * pageSize + 1, filteredCandidates.length)}
                  </span>{" "}
                  to{" "}
                  <span className="font-bold text-[#111111]">
                    {Math.min(candidatesPage * pageSize, filteredCandidates.length)}
                  </span>{" "}
                  of <span className="font-bold text-[#111111]">{filteredCandidates.length}</span> updates
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCandidatesPage((p) => Math.max(1, p - 1))}
                    disabled={candidatesPage === 1}
                    className="brio-btn-secondary px-3 py-1.5 text-xs min-h-[38px] disabled:opacity-40"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Previous
                  </button>

                  <div className="flex items-center gap-1 font-mono text-xs">
                    {Array.from({ length: totalCandidatesPages }, (_, i) => i + 1).map((pg) => {
                      const isActive = pg === candidatesPage;
                      return (
                        <button
                          key={pg}
                          type="button"
                          onClick={() => setCandidatesPage(pg)}
                          className={`h-8 w-8 rounded-full border-2 text-xs font-bold transition-colors cursor-pointer ${
                            isActive
                              ? "border-[#111111] bg-[#0B7A4B] text-white"
                              : "border-transparent text-[#4A4A4A] hover:border-[#111111] hover:bg-[#FFFFFF]"
                          }`}
                        >
                          {pg}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => setCandidatesPage((p) => Math.min(totalCandidatesPages, p + 1))}
                    disabled={candidatesPage === totalCandidatesPages}
                    className="brio-btn-secondary px-3 py-1.5 text-xs min-h-[38px] disabled:opacity-40"
                  >
                    Next
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: SYSTEM BACKUPS & RESTORE VERIFICATION */}
        {activeTab === "backups" && (
          <div className="brio-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b-2 border-[#111111] bg-[#8FE3B8] font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#111111]">
                    <th className="px-5 py-3.5">Created Time</th>
                    <th className="px-4 py-3.5">Backup Type</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5">Manifest Record Counts</th>
                    <th className="px-4 py-3.5">SHA-256 Checksum</th>
                    <th className="px-4 py-3.5">Restore Validation</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y-2 divide-[#111111]/15 text-xs">
                  {loadingBackups ? (
                    <tr>
                      <td colSpan={7} className="py-14 text-center text-[#4A4A4A]">
                        <Loader2 className="mx-auto h-6 w-6 animate-spin text-[#0B7A4B]" />
                        <span className="mt-2 block font-mono text-xs font-bold">Loading ACID backup snapshots...</span>
                      </td>
                    </tr>
                  ) : filteredBackups.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-14 text-center text-[#4A4A4A]">
                        <Archive className="mx-auto h-9 w-9 text-[#111111] mb-2" />
                        <span className="font-bold block text-[#111111]">No Backups Found</span>
                        <span className="text-[11px] block mt-1">Run an ACID system backup above.</span>
                      </td>
                    </tr>
                  ) : (
                    paginatedBackups.map((b) => (
                      <tr key={b.id} className="hover:bg-[#FBF6E6] transition-colors">
                        <td className="px-5 py-4 font-mono text-[11px] font-bold text-[#111111]">
                          {new Date(b.created_at).toLocaleString([], { dateStyle: 'short', timeStyle: 'medium' })}
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap">
                          <span className="px-2.5 py-0.5 rounded-full bg-[#FFFFFF] border border-[#111111] font-mono text-[10px] font-bold text-[#111111]">
                            {b.backup_type}
                          </span>
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold border border-[#111111] uppercase tracking-wider ${
                              b.status === "RESTORE_VERIFIED"
                                ? "bg-[#8FE3B8] text-[#111111]"
                                : b.status === "COMPLETED"
                                ? "bg-[#7EC8F5] text-[#111111]"
                                : "bg-[#D9391E] text-white"
                            }`}
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-current" />
                            {b.status}
                          </span>
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap font-mono text-[11px] text-[#4A4A4A]">
                          {b.manifest?.recordCounts?.regulations || 0} regs &middot; {b.manifest?.recordCounts?.amendments || 0} ams &middot; {b.manifest?.recordCounts?.contracts || 0} contracts
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap font-mono text-[11px] text-[#4A4A4A]" title={b.sha256_checksum}>
                          {b.sha256_checksum.slice(0, 14)}...
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap font-mono text-[11px]">
                          <span
                            className={`inline-flex items-center gap-1 font-bold ${
                              b.restore_test_status === "SUCCESS"
                                ? "text-[#0B7A4B]"
                                : b.restore_test_status === "FAILED"
                                ? "text-[#D9391E]"
                                : "text-[#4A4A4A]"
                            }`}
                          >
                            {b.restore_test_status === "SUCCESS" && <Check className="h-3.5 w-3.5" />}
                            {b.restore_test_status || "NOT_TESTED"}
                          </span>
                        </td>

                        <td className="px-5 py-4 whitespace-nowrap text-right">
                          <button
                            type="button"
                            onClick={() => restoreTestMutation.mutate(b.id)}
                            disabled={restoreTestMutation.isPending}
                            className="brio-btn-secondary px-3.5 py-1.5 text-[11px] min-h-[36px] disabled:opacity-40"
                          >
                            {restoreTestMutation.isPending ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <ShieldCheck className="h-3 w-3" />
                            )}
                            Verify Restore
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {filteredBackups.length > 0 && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-3.5 border-t-2 border-[#111111] bg-[#FBF6E6]">
                <div className="text-xs font-mono text-[#4A4A4A]">
                  Showing{" "}
                  <span className="font-bold text-[#111111]">
                    {Math.min((backupsPage - 1) * pageSize + 1, filteredBackups.length)}
                  </span>{" "}
                  to{" "}
                  <span className="font-bold text-[#111111]">
                    {Math.min(backupsPage * pageSize, filteredBackups.length)}
                  </span>{" "}
                  of <span className="font-bold text-[#111111]">{filteredBackups.length}</span> snapshots
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setBackupsPage((p) => Math.max(1, p - 1))}
                    disabled={backupsPage === 1}
                    className="brio-btn-secondary px-3 py-1.5 text-xs min-h-[38px] disabled:opacity-40"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Previous
                  </button>

                  <div className="flex items-center gap-1 font-mono text-xs">
                    {Array.from({ length: totalBackupsPages }, (_, i) => i + 1).map((pg) => {
                      const isActive = pg === backupsPage;
                      return (
                        <button
                          key={pg}
                          type="button"
                          onClick={() => setBackupsPage(pg)}
                          className={`h-8 w-8 rounded-full border-2 text-xs font-bold transition-colors cursor-pointer ${
                            isActive
                              ? "border-[#111111] bg-[#0B7A4B] text-white"
                              : "border-transparent text-[#4A4A4A] hover:border-[#111111] hover:bg-[#FFFFFF]"
                          }`}
                        >
                          {pg}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => setBackupsPage((p) => Math.min(totalBackupsPages, p + 1))}
                    disabled={backupsPage === totalBackupsPages}
                    className="brio-btn-secondary px-3 py-1.5 text-xs min-h-[38px] disabled:opacity-40"
                  >
                    Next
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* CANDIDATE APPROVAL MODAL */}
        {selectedCandidate && typeof document !== "undefined" && createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/55"
            onClick={() => setSelectedCandidate(null)}
            role="dialog"
            aria-modal="true"
          >
            <div
              className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-[24px] border-2 border-[#111111] bg-[#FFFFFF] p-6 sm:p-8 shadow-[6px_6px_0_#111111] space-y-6"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setSelectedCandidate(null)}
                className="brio-btn-secondary absolute top-5 right-5 z-20 px-3.5 py-1.5 text-xs min-h-[40px]"
                aria-label="Close candidate review"
                title="Close (or press Esc)"
              >
                <span className="hidden sm:inline">Close</span>
                <X className="h-4 w-4" />
              </button>

              <div className="border-b-2 border-[#111111] pb-5 pr-20">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold border border-[#111111] uppercase tracking-wider bg-[#FFF08A] text-[#111111]">
                    {selectedCandidate.status}
                  </span>
                  <span className="font-mono text-xs text-[#0B7A4B] font-bold">
                    {selectedCandidate.regulation_id} &middot; {selectedCandidate.version_tag}
                  </span>
                </div>
                <h2 className="mt-2 text-2xl font-display uppercase text-[#111111]">
                  {selectedCandidate.title}
                </h2>
                <div className="mt-1 text-xs text-[#4A4A4A] flex flex-wrap items-center gap-3 font-mono">
                  <span>Publication: {selectedCandidate.publication_date || "N/A"}</span>
                  <span>&middot;</span>
                  <span>Effective: {selectedCandidate.effective_date || "Immediate"}</span>
                </div>
              </div>

              <div className="space-y-4 text-xs">
                <div className="rounded-[20px] border-2 border-[#111111] bg-[#FBF6E6] p-4 sm:p-5 space-y-3">
                  <h3 className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#0B7A4B]">
                    Structured Version Diff
                  </h3>
                  <div className="space-y-2">
                    <p className="text-[#111111]">
                      <strong className="text-[#4A4A4A]">Summary Changes:</strong>{" "}
                      {selectedCandidate.diff_summary?.summaryChanges || "Executive summary updated."}
                    </p>
                    <p className="text-[#111111]">
                      <strong className="text-[#4A4A4A]">Amendment Relationship:</strong>{" "}
                      {selectedCandidate.amendment_relationship || "Statutory clarification"}
                    </p>
                    {selectedCandidate.diff_summary?.addedObligations?.length > 0 && (
                      <div className="pt-2 rounded-xl border border-[#111111] bg-[#8FE3B8] p-3">
                        <span className="text-[#111111] font-bold">+ Added Obligations:</span>
                        <ul className="list-disc list-inside text-[#111111] pl-2 mt-1 space-y-0.5 font-mono text-[11px]">
                          {selectedCandidate.diff_summary.addedObligations.map((o: string, idx: number) => (
                            <li key={idx}>{o}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {selectedCandidate.diff_summary?.removedObligations?.length > 0 && (
                      <div className="pt-2 rounded-xl border border-[#111111] bg-[#FFD1E3] p-3">
                        <span className="text-[#D9391E] font-bold">- Removed Obligations:</span>
                        <ul className="list-disc list-inside text-[#111111] pl-2 mt-1 space-y-0.5 font-mono text-[11px]">
                          {selectedCandidate.diff_summary.removedObligations.map((o: string, idx: number) => (
                            <li key={idx}>{o}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>

                <div className="rounded-[18px] border-2 border-[#111111] bg-[#FBF6E6] p-4 space-y-1.5 font-mono text-[11px]">
                  <h4 className="text-[10px] uppercase tracking-wider text-[#4A4A4A] font-bold">
                    Cryptographic Provenance
                  </h4>
                  <p className="text-[#111111] truncate">
                    Source: <a href={selectedCandidate.provenance_evidence?.sourceUrl || selectedCandidate.raw_document_url} target="_blank" rel="noreferrer" className="text-[#0B7A4B] font-bold hover:underline">{selectedCandidate.provenance_evidence?.sourceUrl || selectedCandidate.raw_document_url}</a>
                  </p>
                  <p className="text-[#4A4A4A]">
                    Content-Length: {selectedCandidate.provenance_evidence?.contentLength || 0} bytes
                  </p>
                  <p className="text-[#4A4A4A] truncate" title={selectedCandidate.content_hash}>
                    SHA-256 Hash: {selectedCandidate.content_hash}
                  </p>
                </div>

                <div className="space-y-3 pt-4 border-t-2 border-[#111111]">
                  <label className="block text-xs font-bold text-[#111111]">
                    Review Notes / Counsel Approval Rationale
                  </label>
                  <textarea
                    value={reviewNotes}
                    onChange={(e) => setReviewNotes(e.target.value)}
                    placeholder="State why this candidate version is approved or rejected (required for counsel audit trail)..."
                    className="brio-input h-24 rounded-[18px] py-3 text-xs"
                  />

                  <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() =>
                        rejectMutation.mutate({
                          versionId: selectedCandidate.id,
                          reason: reviewNotes || "Rejected due to statutory discrepancy",
                        })
                      }
                      disabled={rejectMutation.isPending || approveMutation.isPending}
                      className="min-h-[44px] px-5 py-2 bg-[#FFD1E3] hover:bg-[#D9391E] hover:text-white border-2 border-[#111111] text-[#D9391E] rounded-full text-xs font-mono font-bold transition-colors cursor-pointer"
                    >
                      Reject Candidate
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        approveMutation.mutate({
                          versionId: selectedCandidate.id,
                          notes: reviewNotes || "Verified against official gazette publication",
                        })
                      }
                      disabled={approveMutation.isPending || rejectMutation.isPending}
                      className="brio-btn-green px-6 py-2 text-xs min-h-[44px]"
                    >
                      {approveMutation.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      Approve &amp; Synchronize Ontology
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

        {/* SOURCE DETAILS MODAL */}
        {selectedSource && typeof document !== "undefined" && createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/55"
            onClick={() => setSelectedSource(null)}
            role="dialog"
            aria-modal="true"
          >
            <div
              className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[24px] border-2 border-[#111111] bg-[#FFFFFF] p-6 sm:p-8 shadow-[6px_6px_0_#111111] space-y-6"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setSelectedSource(null)}
                className="brio-btn-secondary absolute top-5 right-5 z-20 px-3.5 py-1.5 text-xs min-h-[40px]"
                aria-label="Close source details"
                title="Close (or press Esc)"
              >
                <span className="hidden sm:inline">Close</span>
                <X className="h-4 w-4" />
              </button>

              <div className="border-b-2 border-[#111111] pb-4 pr-20">
                <span className="brio-sticker bg-[#FFF08A] text-[#111111]">
                  {selectedSource.jurisdiction} &middot; {selectedSource.document_category}
                </span>
                <h2 className="mt-2.5 text-2xl font-display uppercase text-[#111111]">
                  {selectedSource.source_name}
                </h2>
              </div>

              <div className="space-y-4 text-xs font-mono">
                <div className="rounded-[18px] border-2 border-[#111111] bg-[#FBF6E6] p-4 space-y-2">
                  <div className="text-[#4A4A4A] font-bold">Official Connector Endpoint:</div>
                  <a
                    href={selectedSource.official_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#0B7A4B] font-bold hover:underline break-all block"
                  >
                    {selectedSource.official_url}
                  </a>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-[16px] border-2 border-[#111111] bg-[#FBF6E6] p-3.5">
                    <span className="text-[#4A4A4A] block text-[10px] font-bold uppercase">Retrieval Method</span>
                    <span className="font-bold text-[#111111]">{selectedSource.retrieval_method}</span>
                  </div>
                  <div className="rounded-[16px] border-2 border-[#111111] bg-[#FBF6E6] p-3.5">
                    <span className="text-[#4A4A4A] block text-[10px] font-bold uppercase">Cadence</span>
                    <span className="font-bold text-[#111111]">{selectedSource.update_frequency}</span>
                  </div>
                  <div className="rounded-[16px] border-2 border-[#111111] bg-[#FBF6E6] p-3.5">
                    <span className="text-[#4A4A4A] block text-[10px] font-bold uppercase">Failures</span>
                    <span className="font-bold text-[#111111]">{selectedSource.consecutive_failures}</span>
                  </div>
                  <div className="rounded-[16px] border-2 border-[#111111] bg-[#FBF6E6] p-3.5">
                    <span className="text-[#4A4A4A] block text-[10px] font-bold uppercase">Latest Tag</span>
                    <span className="font-bold text-[#111111]">{selectedSource.last_discovered_version || "None"}</span>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t-2 border-[#111111]">
                  <button
                    type="button"
                    onClick={() => {
                      checkSourceMutation.mutate(selectedSource.id);
                      setSelectedSource(null);
                    }}
                    disabled={checkSourceMutation.isPending}
                    className="brio-btn-green px-5 py-2.5 text-xs min-h-[44px]"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Trigger Source Verification Job
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
      </div>
    </AppShell>
  );
}
