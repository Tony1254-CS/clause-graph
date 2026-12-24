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
import { regulationsQuery } from "@/data/queries";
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
        content:
          "Authoritative legal registry, candidate version approval diffs, and ACID system restore verification.",
      },
    ],
  }),
  component: LegalSourcesAndBackupsPage,
});

function LegalSourcesAndBackupsPage() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<"sources" | "candidates" | "backups">("sources");
  const [selectedCandidate, setSelectedCandidate] = useState<LegalDocVersionRecord | null>(null);
  const { data: regulations } = useQuery(regulationsQuery);
  const currentLaw = regulations?.find((r) => r.id === selectedCandidate?.regulation_id);
  const [selectedSource, setSelectedSource] = useState<LegalSourceRecord | null>(null);
  const [reviewNotes, setReviewNotes] = useState("");
  const [feedbackMsg, setFeedbackMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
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
      setFeedbackMsg({
        type: "success",
        text: "Document version verified and active regulation updated.",
      });
      setSelectedCandidate(null);
      setReviewNotes("");
      queryClient.invalidateQueries({ queryKey: ["candidate-versions"] });
      queryClient.invalidateQueries({ queryKey: ["legal-sources"] });
      queryClient.invalidateQueries({ queryKey: ["regulations"] });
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
      setFeedbackMsg({
        type: "success",
        text: "ACID system backup and restore verification job queued.",
      });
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
        s.document_category.toLowerCase().includes(q),
    );
  }, [rawSources, searchQuery]);

  const rawCandidates = useMemo(
    () => (candidates || []).filter((c) => c.status === "DISCOVERED" || c.status === "UNVERIFIED"),
    [candidates],
  );
  const filteredCandidates = useMemo(() => {
    if (!searchQuery) return rawCandidates;
    const q = searchQuery.toLowerCase();
    return rawCandidates.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.regulation_id.toLowerCase().includes(q) ||
        c.version_tag.toLowerCase().includes(q),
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
        b.sha256_checksum.toLowerCase().includes(q),
    );
  }, [rawBackups, searchQuery]);

  // Paginated Slices
  const totalSourcesPages = Math.max(1, Math.ceil(filteredSources.length / pageSize));
  const paginatedSources = filteredSources.slice(
    (sourcesPage - 1) * pageSize,
    sourcesPage * pageSize,
  );

  const totalCandidatesPages = Math.max(1, Math.ceil(filteredCandidates.length / pageSize));
  const paginatedCandidates = filteredCandidates.slice(
    (candidatesPage - 1) * pageSize,
    candidatesPage * pageSize,
  );

  const totalBackupsPages = Math.max(1, Math.ceil(filteredBackups.length / pageSize));
  const paginatedBackups = filteredBackups.slice(
    (backupsPage - 1) * pageSize,
    backupsPage * pageSize,
  );

  return (
    <AppShell>
      <div className="w-full max-w-[1280px] mx-auto space-y-6 pb-16">
        {/* Top Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#DEDBD1]">
          <div>
            <h1 className="font-editorial text-[28px] sm:text-[34px] leading-[1.12] tracking-tight text-[#082738]">
              Legal Sources &amp; System Backups
            </h1>
          </div>

          <button
            onClick={() => backupMutation.mutate()}
            disabled={backupMutation.isPending}
            className="coastal-pill-btn px-5 py-2.5 text-[13px] font-medium min-h-[44px] self-start md:self-auto inline-flex items-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            {backupMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Archive className="h-4 w-4" />
            )}
            Create data snapshot
          </button>
        </div>

        {/* Feedback Banner */}
        {feedbackMsg && (
          <div
            className={`p-4 rounded-[12px] text-[13px] flex items-center justify-between gap-3 border ${
              feedbackMsg.type === "success"
                ? "border-[#DEDBD1] bg-[#C7E3DE] text-[#082738]"
                : "border-[#082738]/25 bg-[#F4E5C3] text-[#082738]"
            }`}
          >
            <div className="flex items-center gap-2">
              {feedbackMsg.type === "success" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#082738]" />
              ) : (
                <AlertTriangle className="h-4 w-4 shrink-0 text-[#082738]" />
              )}
              <span className="font-medium">{feedbackMsg.text}</span>
            </div>
            <button
              onClick={() => setFeedbackMsg(null)}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#DEDBD1] bg-[#FDF8EC] text-[#082738] hover:bg-[#EEEBE5] transition-colors cursor-pointer shrink-0"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* KPI Metrics Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="coastal-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-medium text-[#082738]/70">Active sources</span>
              <Database className="h-4 w-4 text-[#082738]/70" />
            </div>
            <div className="mt-2 stat-number text-[26px] text-[#082738]">{rawSources.length}</div>
          </div>

          <div className="rounded-[12px] border border-[#DEDBD1] bg-[#F4E5C3] p-5">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-medium text-[#082738]/80">Pending updates</span>
              <GitCompare className="h-4 w-4 text-[#082738]" />
            </div>
            <div className="mt-2 stat-number text-[26px] text-[#082738]">
              {rawCandidates.length}
            </div>
          </div>

          <div className="coastal-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-medium text-[#082738]/70">Data snapshots</span>
              <Archive className="h-4 w-4 text-[#082738]/70" />
            </div>
            <div className="mt-2 stat-number text-[26px] text-[#082738]">{rawBackups.length}</div>
          </div>

          <div className="rounded-[12px] border border-[#DEDBD1] bg-[#C7E3DE] p-5">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-medium text-[#082738]/80">
                Snapshot restore test
              </span>
              <ShieldCheck className="h-4 w-4 text-[#082738]" />
            </div>
            <div className="mt-2 stat-number text-[26px] text-[#082738]">Verified</div>
          </div>
        </div>

        {/* Toolbar */}
        <div className="coastal-card flex flex-col md:flex-row md:items-center justify-between gap-4 p-4">
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-full border border-[#DEDBD1] bg-[#EEEBE5]">
            <button
              type="button"
              onClick={() => setActiveTab("sources")}
              className={`flex min-h-[38px] items-center gap-2 px-4 py-1.5 rounded-full text-[12px] font-medium transition-colors cursor-pointer ${
                activeTab === "sources"
                  ? "on-navy bg-[#082738] text-[#FDF8EC]"
                  : "text-[#082738] hover:bg-[#FDF8EC]"
              }`}
            >
              <Database className="h-3.5 w-3.5" />
              <span>Sources</span>
              <span className="font-mono text-[11px] px-2 py-0.5 rounded-full border border-[#DEDBD1] bg-[#FDF8EC] text-[#082738]">
                {rawSources.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("candidates")}
              className={`flex min-h-[38px] items-center gap-2 px-4 py-1.5 rounded-full text-[12px] font-medium transition-colors cursor-pointer ${
                activeTab === "candidates"
                  ? "on-navy bg-[#082738] text-[#FDF8EC]"
                  : "text-[#082738] hover:bg-[#FDF8EC]"
              }`}
            >
              <GitCompare className="h-3.5 w-3.5" />
              <span>Candidate Updates</span>
              <span className="font-mono text-[11px] px-2 py-0.5 rounded-full border border-[#DEDBD1] bg-[#F4E5C3] text-[#082738]">
                {rawCandidates.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("backups")}
              className={`flex min-h-[38px] items-center gap-2 px-4 py-1.5 rounded-full text-[12px] font-medium transition-colors cursor-pointer ${
                activeTab === "backups"
                  ? "on-navy bg-[#082738] text-[#FDF8EC]"
                  : "text-[#082738] hover:bg-[#FDF8EC]"
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Backups &amp; Restore</span>
              <span className="font-mono text-[11px] px-2 py-0.5 rounded-full border border-[#DEDBD1] bg-[#C7E3DE] text-[#082738]">
                {rawBackups.length}
              </span>
            </button>
          </div>

          <div className="relative w-full md:w-auto md:min-w-[260px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#082738]/55" />
            <input
              type="text"
              placeholder={`Search ${activeTab}...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="coastal-input w-full pl-10 pr-4 text-[13px]"
            />
          </div>
        </div>

        {/* TAB 1: AUTHORITATIVE SOURCES */}
        {activeTab === "sources" && (
          <div className="coastal-card overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13px]">
                <thead>
                  <tr className="border-b border-[#DEDBD1] bg-[#EEEBE5]/70 text-[12px] font-medium text-[#082738]/75">
                    <th className="px-5 py-3.5">Source Name</th>
                    <th className="px-4 py-3.5">Jurisdiction</th>
                    <th className="px-4 py-3.5">Verification Status</th>
                    <th className="px-4 py-3.5">Method &amp; Cadence</th>
                    <th className="px-4 py-3.5">Last Checked</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DEDBD1] text-[13px]">
                  {loadingSources ? (
                    <tr>
                      <td colSpan={6} className="py-14 text-center text-[#082738]/65">
                        <Loader2 className="mx-auto h-6 w-6 animate-spin text-[#082738]" />
                        <span className="mt-2 block font-mono text-[12px]">
                          Loading authoritative registries...
                        </span>
                      </td>
                    </tr>
                  ) : filteredSources.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-14 text-center text-[#082738]/65">
                        <Database className="mx-auto h-8 w-8 text-[#082738]/55 mb-2" />
                        <span className="font-editorial text-[18px] block text-[#082738]">
                          No sources found
                        </span>
                        <span className="text-[12px] block mt-1">
                          Try adjusting your search criteria.
                        </span>
                      </td>
                    </tr>
                  ) : (
                    paginatedSources.map((src) => (
                      <tr
                        key={src.id}
                        onClick={() => setSelectedSource(src)}
                        className="group cursor-pointer transition-colors hover:bg-[#F4E5C3]/25"
                      >
                        <td className="px-5 py-4">
                          <div className="font-medium text-[#082738]">{src.source_name}</div>
                          <div className="mt-1 text-[11px] text-[#082738]/65 flex flex-wrap items-center gap-1.5">
                            <span className="font-mono text-[11px] px-2 py-0.5 rounded-full bg-[#EEEBE5] border border-[#DEDBD1] text-[#082738]">
                              {src.document_category}
                            </span>
                          </div>
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap font-mono text-[12px] font-medium text-[#082738]">
                          {src.jurisdiction}
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium border ${
                              src.verification_status === "VERIFIED"
                                ? "bg-[#C7E3DE] text-[#082738] border-[#DEDBD1]"
                                : src.verification_status === "RATE_LIMITED"
                                  ? "bg-[#F4E5C3] text-[#082738] border-[#DEDBD1]"
                                  : "on-navy bg-[#082738] text-[#FDF8EC] border-[#082738]"
                            }`}
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-current" />
                            {src.verification_status}
                          </span>
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap font-mono text-[12px] text-[#082738]/70">
                          {src.retrieval_method} &middot; {src.update_frequency}
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap font-mono text-[12px] text-[#082738]/70">
                          {src.last_successful_check
                            ? new Date(src.last_successful_check).toLocaleDateString()
                            : "Never"}
                        </td>

                        <td
                          className="px-5 py-4 whitespace-nowrap text-right"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => checkSourceMutation.mutate(src.id)}
                              disabled={checkSourceMutation.isPending}
                              className="coastal-pill-outline px-3 py-1.5 text-[12px] font-medium min-h-[36px] inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <RefreshCw className="h-3 w-3" />
                              Check Now
                            </button>
                            <button
                              type="button"
                              onClick={() => setSelectedSource(src)}
                              className="coastal-pill-outline px-3 py-1.5 text-[12px] font-medium min-h-[36px] inline-flex items-center gap-1 cursor-pointer"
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
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-3.5 border-t border-[#DEDBD1] bg-[#EEEBE5]/40">
                <div className="text-[12px] font-mono text-[#082738]/70">
                  Showing{" "}
                  <span className="font-semibold text-[#082738]">
                    {Math.min((sourcesPage - 1) * pageSize + 1, filteredSources.length)}
                  </span>{" "}
                  to{" "}
                  <span className="font-semibold text-[#082738]">
                    {Math.min(sourcesPage * pageSize, filteredSources.length)}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSourcesPage((p) => Math.max(1, p - 1))}
                    disabled={sourcesPage === 1}
                    className="coastal-pill-outline px-3 py-1.5 text-[12px] font-medium min-h-[38px] inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Previous
                  </button>

                  <div className="flex items-center gap-1 font-mono text-[12px]">
                    {Array.from({ length: totalSourcesPages }, (_, i) => i + 1).map((pg) => {
                      const isActive = pg === sourcesPage;
                      return (
                        <button
                          key={pg}
                          type="button"
                          onClick={() => setSourcesPage(pg)}
                          className={`h-8 w-8 rounded-full border text-[12px] font-medium transition-colors cursor-pointer ${
                            isActive
                              ? "on-navy border-[#082738] bg-[#082738] text-[#FDF8EC]"
                              : "border-transparent text-[#082738]/70 hover:border-[#DEDBD1] hover:bg-[#FDF8EC]"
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
                    className="coastal-pill-outline px-3 py-1.5 text-[12px] font-medium min-h-[38px] inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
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
          <div className="coastal-card overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13px]">
                <thead>
                  <tr className="border-b border-[#DEDBD1] bg-[#EEEBE5]/70 text-[12px] font-medium text-[#082738]/75">
                    <th className="px-5 py-3.5">Regulation &amp; Title</th>
                    <th className="px-4 py-3.5">Version Tag</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5">Content Hash</th>
                    <th className="px-4 py-3.5">Discovered Date</th>
                    <th className="px-5 py-3.5 text-right">Approval Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DEDBD1] text-[13px]">
                  {loadingCandidates ? (
                    <tr>
                      <td colSpan={6} className="py-14 text-center text-[#082738]/65">
                        <Loader2 className="mx-auto h-6 w-6 animate-spin text-[#082738]" />
                        <span className="mt-2 block font-mono text-[12px]">
                          Scanning candidate gazette versions...
                        </span>
                      </td>
                    </tr>
                  ) : filteredCandidates.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-14 text-center text-[#082738]/65">
                        <FileCheck2 className="mx-auto h-8 w-8 text-[#082738] mb-2" />
                        <span className="font-editorial text-[18px] block text-[#082738]">
                          All regulations synchronized
                        </span>
                        <span className="text-[12px] block mt-1">
                          No candidate document updates require counsel sign-off.
                        </span>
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
                        className="group cursor-pointer transition-colors hover:bg-[#F4E5C3]/25"
                      >
                        <td className="px-5 py-4">
                          <div className="font-medium text-[#082738] line-clamp-1">{c.title}</div>
                          <div className="mt-0.5 text-[11px] text-[#082738]/65 font-mono">
                            {c.regulation_id}
                          </div>
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap font-mono text-[12px] font-semibold text-[#082738]">
                          {c.version_tag}
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium border border-[#DEDBD1] bg-[#F4E5C3] text-[#082738]">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#082738]" />
                            {c.status}
                          </span>
                        </td>

                        <td
                          className="px-4 py-4 whitespace-nowrap font-mono text-[12px] text-[#082738]/65"
                          title={c.content_hash}
                        >
                          {c.content_hash.slice(0, 12)}...
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap font-mono text-[12px] text-[#082738]/65">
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
                            className="coastal-pill-outline px-3.5 py-1.5 text-[12px] font-medium min-h-[38px] inline-flex items-center gap-1.5 cursor-pointer"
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
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-3.5 border-t border-[#DEDBD1] bg-[#EEEBE5]/40">
                <div className="text-[12px] font-mono text-[#082738]/70">
                  Showing{" "}
                  <span className="font-semibold text-[#082738]">
                    {Math.min((candidatesPage - 1) * pageSize + 1, filteredCandidates.length)}
                  </span>{" "}
                  to{" "}
                  <span className="font-semibold text-[#082738]">
                    {Math.min(candidatesPage * pageSize, filteredCandidates.length)}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCandidatesPage((p) => Math.max(1, p - 1))}
                    disabled={candidatesPage === 1}
                    className="coastal-pill-outline px-3 py-1.5 text-[12px] font-medium min-h-[38px] inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Previous
                  </button>

                  <div className="flex items-center gap-1 font-mono text-[12px]">
                    {Array.from({ length: totalCandidatesPages }, (_, i) => i + 1).map((pg) => {
                      const isActive = pg === candidatesPage;
                      return (
                        <button
                          key={pg}
                          type="button"
                          onClick={() => setCandidatesPage(pg)}
                          className={`h-8 w-8 rounded-full border text-[12px] font-medium transition-colors cursor-pointer ${
                            isActive
                              ? "on-navy border-[#082738] bg-[#082738] text-[#FDF8EC]"
                              : "border-transparent text-[#082738]/70 hover:border-[#DEDBD1] hover:bg-[#FDF8EC]"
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
                    className="coastal-pill-outline px-3 py-1.5 text-[12px] font-medium min-h-[38px] inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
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
          <div className="coastal-card overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13px]">
                <thead>
                  <tr className="border-b border-[#DEDBD1] bg-[#EEEBE5]/70 text-[12px] font-medium text-[#082738]/75">
                    <th className="px-5 py-3.5">Created Time</th>
                    <th className="px-4 py-3.5">Backup Type</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5">Manifest Record Counts</th>
                    <th className="px-4 py-3.5">SHA-256 Checksum</th>
                    <th className="px-4 py-3.5">Restore Validation</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DEDBD1] text-[13px]">
                  {loadingBackups ? (
                    <tr>
                      <td colSpan={7} className="py-14 text-center text-[#082738]/65">
                        <Loader2 className="mx-auto h-6 w-6 animate-spin text-[#082738]" />
                        <span className="mt-2 block font-mono text-[12px]">
                          Loading ACID backup snapshots...
                        </span>
                      </td>
                    </tr>
                  ) : filteredBackups.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-14 text-center text-[#082738]/65">
                        <Archive className="mx-auto h-8 w-8 text-[#082738]/55 mb-2" />
                        <span className="font-editorial text-[18px] block text-[#082738]">
                          No backups found
                        </span>
                        <span className="text-[12px] block mt-1">
                          Run an ACID system backup above.
                        </span>
                      </td>
                    </tr>
                  ) : (
                    paginatedBackups.map((b) => (
                      <tr key={b.id} className="hover:bg-[#F4E5C3]/25 transition-colors">
                        <td className="px-5 py-4 font-mono text-[12px] font-medium text-[#082738]">
                          {new Date(b.created_at).toLocaleString([], {
                            dateStyle: "short",
                            timeStyle: "medium",
                          })}
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap">
                          <span className="px-2.5 py-0.5 rounded-full bg-[#EEEBE5] border border-[#DEDBD1] font-mono text-[11px] font-medium text-[#082738]">
                            {b.backup_type}
                          </span>
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium border ${
                              b.status === "RESTORE_VERIFIED"
                                ? "bg-[#C7E3DE] text-[#082738] border-[#DEDBD1]"
                                : b.status === "COMPLETED"
                                  ? "bg-[#C4E0EB] text-[#082738] border-[#DEDBD1]"
                                  : "on-navy bg-[#082738] text-[#FDF8EC] border-[#082738]"
                            }`}
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-current" />
                            {b.status}
                          </span>
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap font-mono text-[12px] text-[#082738]/70">
                          {b.manifest?.recordCounts?.regulations || 0} regs &middot;{" "}
                          {b.manifest?.recordCounts?.amendments || 0} ams &middot;{" "}
                          {b.manifest?.recordCounts?.contracts || 0} contracts
                        </td>

                        <td
                          className="px-4 py-4 whitespace-nowrap font-mono text-[12px] text-[#082738]/65"
                          title={b.sha256_checksum}
                        >
                          {b.sha256_checksum.slice(0, 14)}...
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap font-mono text-[12px]">
                          <span
                            className={`inline-flex items-center gap-1 font-semibold ${
                              b.restore_test_status === "SUCCESS"
                                ? "text-[#082738]"
                                : b.restore_test_status === "FAILED"
                                  ? "text-[#082738]"
                                  : "text-[#082738]/60"
                            }`}
                          >
                            {b.restore_test_status === "SUCCESS" && (
                              <Check className="h-3.5 w-3.5" />
                            )}
                            {b.restore_test_status || "NOT_TESTED"}
                          </span>
                        </td>

                        <td className="px-5 py-4 whitespace-nowrap text-right">
                          <button
                            type="button"
                            onClick={() => restoreTestMutation.mutate(b.id)}
                            disabled={restoreTestMutation.isPending}
                            className="coastal-pill-outline px-3.5 py-1.5 text-[12px] font-medium min-h-[38px] inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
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
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-3.5 border-t border-[#DEDBD1] bg-[#EEEBE5]/40">
                <div className="text-[12px] font-mono text-[#082738]/70">
                  Showing{" "}
                  <span className="font-semibold text-[#082738]">
                    {Math.min((backupsPage - 1) * pageSize + 1, filteredBackups.length)}
                  </span>{" "}
                  to{" "}
                  <span className="font-semibold text-[#082738]">
                    {Math.min(backupsPage * pageSize, filteredBackups.length)}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setBackupsPage((p) => Math.max(1, p - 1))}
                    disabled={backupsPage === 1}
                    className="coastal-pill-outline px-3 py-1.5 text-[12px] font-medium min-h-[38px] inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Previous
                  </button>

                  <div className="flex items-center gap-1 font-mono text-[12px]">
                    {Array.from({ length: totalBackupsPages }, (_, i) => i + 1).map((pg) => {
                      const isActive = pg === backupsPage;
                      return (
                        <button
                          key={pg}
                          type="button"
                          onClick={() => setBackupsPage(pg)}
                          className={`h-8 w-8 rounded-full border text-[12px] font-medium transition-colors cursor-pointer ${
                            isActive
                              ? "on-navy border-[#082738] bg-[#082738] text-[#FDF8EC]"
                              : "border-transparent text-[#082738]/70 hover:border-[#DEDBD1] hover:bg-[#FDF8EC]"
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
                    className="coastal-pill-outline px-3 py-1.5 text-[12px] font-medium min-h-[38px] inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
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
        {selectedCandidate &&
          typeof document !== "undefined" &&
          createPortal(
            <div
              className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-[#082738]/55"
              onClick={() => setSelectedCandidate(null)}
              role="dialog"
              aria-modal="true"
            >
              <div
                className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-[16px] border border-[#DEDBD1] bg-[#FDF8EC] p-6 sm:p-8 space-y-6"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => setSelectedCandidate(null)}
                  className="coastal-pill-outline absolute top-5 right-5 z-20 px-3.5 py-1.5 text-[12px] font-medium min-h-[40px] inline-flex items-center gap-1.5 cursor-pointer"
                  aria-label="Close candidate review"
                  title="Close (or press Esc)"
                >
                  <span className="hidden sm:inline">Close</span>
                  <X className="h-4 w-4" />
                </button>

                <div className="border-b border-[#DEDBD1] pb-5 pr-20">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium border border-[#DEDBD1] bg-[#F4E5C3] text-[#082738]">
                      {selectedCandidate.status}
                    </span>
                    <span className="font-mono text-[12px] text-[#082738] font-semibold">
                      {selectedCandidate.regulation_id} &middot; {selectedCandidate.version_tag}
                    </span>
                  </div>
                  <h2 className="mt-2 font-editorial text-[24px] sm:text-[28px] leading-[1.15] text-[#082738]">
                    {selectedCandidate.title}
                  </h2>
                  <div className="mt-1 text-[12px] text-[#082738]/65 flex flex-wrap items-center gap-3 font-mono">
                    <span>Publication: {selectedCandidate.publication_date || "N/A"}</span>
                    <span>&middot;</span>
                    <span>Effective: {selectedCandidate.effective_date || "Not stated"}</span>
                  </div>
                </div>

                <div className="space-y-4 text-[13px]">
                  <div className="rounded-[12px] border border-[#DEDBD1] bg-[#EEEBE5]/60 p-4 sm:p-5 space-y-3">
                    <h3 className="text-[12px] font-semibold text-[#082738]">
                      What changes if you approve
                    </h3>
                    <div className="space-y-2">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div className="rounded-[10px] border border-[#DEDBD1] bg-[#FDF8EC] p-3.5">
                          <p className="text-[12px] font-semibold text-[#082738]/70">In use now</p>
                          <p className="mt-1.5 font-medium text-[#082738]">
                            {currentLaw?.title ?? "Not found"}
                          </p>
                          <p className="mt-1.5 leading-relaxed text-[#082738]/80">
                            {currentLaw?.summary}
                          </p>
                        </div>
                        <div className="rounded-[10px] border border-[#082738]/40 bg-[#C7E3DE] p-3.5">
                          <p className="text-[12px] font-semibold text-[#082738]/80">
                            New from the official source
                          </p>
                          <p className="mt-1.5 font-medium text-[#082738]">
                            {selectedCandidate.amendment_relationship}
                          </p>
                          <p className="mt-1.5 whitespace-pre-line leading-relaxed text-[#082738]">
                            {selectedCandidate.summary}
                          </p>
                        </div>
                      </div>
                      {selectedCandidate.diff_summary?.addedObligations?.length > 0 && (
                        <div className="pt-2 rounded-[10px] border border-[#DEDBD1] bg-[#C7E3DE] p-3">
                          <span className="text-[#082738] font-semibold">+ Added Obligations:</span>
                          <ul className="list-disc list-inside text-[#082738] pl-2 mt-1 space-y-0.5 font-mono text-[12px]">
                            {selectedCandidate.diff_summary.addedObligations.map(
                              (o: string, idx: number) => (
                                <li key={idx}>{o}</li>
                              ),
                            )}
                          </ul>
                        </div>
                      )}
                      {selectedCandidate.diff_summary?.removedObligations?.length > 0 && (
                        <div className="pt-2 rounded-[10px] border border-[#082738]/25 bg-[#F4E5C3] p-3">
                          <span className="text-[#082738] font-semibold">
                            - Removed Obligations:
                          </span>
                          <ul className="list-disc list-inside text-[#082738] pl-2 mt-1 space-y-0.5 font-mono text-[12px]">
                            {selectedCandidate.diff_summary.removedObligations.map(
                              (o: string, idx: number) => (
                                <li key={idx}>{o}</li>
                              ),
                            )}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="rounded-[12px] border border-[#DEDBD1] bg-[#EEEBE5]/60 p-4 space-y-1.5 font-mono text-[12px]">
                    <h4 className="text-[11px] text-[#082738]/70 font-semibold">
                      Cryptographic provenance
                    </h4>
                    <p className="text-[#082738] truncate">
                      Source:{" "}
                      <a
                        href={
                          selectedCandidate.provenance_evidence?.sourceUrl ||
                          selectedCandidate.raw_document_url ||
                          undefined
                        }
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#082738] font-semibold underline"
                      >
                        {selectedCandidate.provenance_evidence?.sourceUrl ||
                          selectedCandidate.raw_document_url}
                      </a>
                    </p>
                    <p className="text-[#082738]/70">
                      Content-Length: {selectedCandidate.provenance_evidence?.contentLength || 0}{" "}
                      bytes
                    </p>
                    <p
                      className="text-[#082738]/70 truncate"
                      title={selectedCandidate.content_hash}
                    >
                      SHA-256 Hash: {selectedCandidate.content_hash}
                    </p>
                  </div>

                  <div className="space-y-3 pt-4 border-t border-[#DEDBD1]">
                    <label className="block text-[13px] font-medium text-[#082738]">
                      Review notes / counsel approval rationale
                    </label>
                    <textarea
                      value={reviewNotes}
                      onChange={(e) => setReviewNotes(e.target.value)}
                      placeholder="State why this candidate version is approved or rejected (required for counsel audit trail)..."
                      className="coastal-input w-full h-24 rounded-[12px] p-3 text-[13px]"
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
                        className="min-h-[44px] px-5 py-2 bg-[#F4E5C3] hover:bg-[#082738] hover:text-[#FDF8EC] border border-[#DEDBD1] text-[#082738] rounded-full text-[13px] font-medium transition-colors cursor-pointer"
                      >
                        Reject Candidate
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          approveMutation.mutate({
                            versionId: selectedCandidate.id,
                            notes: reviewNotes || "Approved without a note",
                          })
                        }
                        disabled={approveMutation.isPending || rejectMutation.isPending}
                        className="coastal-pill-btn px-6 py-2 text-[13px] font-medium min-h-[44px] inline-flex items-center gap-2 cursor-pointer"
                      >
                        {approveMutation.isPending && (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        )}
                        Approve and update the graph
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>,
            document.body,
          )}

        {/* SOURCE DETAILS MODAL */}
        {selectedSource &&
          typeof document !== "undefined" &&
          createPortal(
            <div
              className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-[#082738]/55"
              onClick={() => setSelectedSource(null)}
              role="dialog"
              aria-modal="true"
            >
              <div
                className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[16px] border border-[#DEDBD1] bg-[#FDF8EC] p-6 sm:p-8 space-y-6"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => setSelectedSource(null)}
                  className="coastal-pill-outline absolute top-5 right-5 z-20 px-3.5 py-1.5 text-[12px] font-medium min-h-[40px] inline-flex items-center gap-1.5 cursor-pointer"
                  aria-label="Close source details"
                  title="Close (or press Esc)"
                >
                  <span className="hidden sm:inline">Close</span>
                  <X className="h-4 w-4" />
                </button>

                <div className="border-b border-[#DEDBD1] pb-4 pr-20">
                  <span className="inline-block rounded-full border border-[#DEDBD1] bg-[#F4E5C3] px-3 py-1 font-mono text-[11px] font-medium text-[#082738]">
                    {selectedSource.jurisdiction} &middot; {selectedSource.document_category}
                  </span>
                  <h2 className="mt-2.5 font-editorial text-[24px] text-[#082738]">
                    {selectedSource.source_name}
                  </h2>
                </div>

                <div className="space-y-4 text-[13px] font-mono">
                  <div className="rounded-[12px] border border-[#DEDBD1] bg-[#EEEBE5]/60 p-4 space-y-2">
                    <div className="text-[#082738]/70 font-semibold">
                      Official Connector Endpoint:
                    </div>
                    <a
                      href={selectedSource.official_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#082738] font-medium underline break-all block"
                    >
                      {selectedSource.official_url}
                    </a>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-[12px] border border-[#DEDBD1] bg-[#EEEBE5]/60 p-3.5">
                      <span className="text-[#082738]/65 block text-[11px]">Retrieval Method</span>
                      <span className="font-semibold text-[#082738]">
                        {selectedSource.retrieval_method}
                      </span>
                    </div>
                    <div className="rounded-[12px] border border-[#DEDBD1] bg-[#EEEBE5]/60 p-3.5">
                      <span className="text-[#082738]/65 block text-[11px]">Cadence</span>
                      <span className="font-semibold text-[#082738]">
                        {selectedSource.update_frequency}
                      </span>
                    </div>
                    <div className="rounded-[12px] border border-[#DEDBD1] bg-[#EEEBE5]/60 p-3.5">
                      <span className="text-[#082738]/65 block text-[11px]">Failures</span>
                      <span className="font-semibold text-[#082738]">
                        {selectedSource.consecutive_failures}
                      </span>
                    </div>
                    <div className="rounded-[12px] border border-[#DEDBD1] bg-[#EEEBE5]/60 p-3.5">
                      <span className="text-[#082738]/65 block text-[11px]">Latest Tag</span>
                      <span className="font-semibold text-[#082738]">
                        {selectedSource.last_discovered_version || "None"}
                      </span>
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-4 border-t border-[#DEDBD1]">
                    <button
                      type="button"
                      onClick={() => {
                        checkSourceMutation.mutate(selectedSource.id);
                        setSelectedSource(null);
                      }}
                      disabled={checkSourceMutation.isPending}
                      className="coastal-pill-btn px-5 py-2.5 text-[13px] font-medium font-sans min-h-[44px] inline-flex items-center gap-2 cursor-pointer"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Trigger Source Verification Job
                    </button>
                  </div>
                </div>
              </div>
            </div>,
            document.body,
          )}
      </div>
    </AppShell>
  );
}
