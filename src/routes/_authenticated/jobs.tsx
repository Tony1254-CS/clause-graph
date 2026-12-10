import { useState, useMemo, useEffect } from "react";
import { createPortal } from "react-dom";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Clock,
  Play,
  RotateCcw,
  Search,
  XCircle,
  FileText,
  ShieldAlert,
  Loader2,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  X,
  Layers,
  Terminal,
} from "lucide-react";
import { AppShell } from "@/components/clausegraph/AppShell";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import {
  listJobsFn,
  getJobMetricsFn,
  retryJobFn,
  cancelJobFn,
  enqueueCitationAuditFn,
  enqueueBatchEvalFn,
} from "@/lib/jobs.functions";
import type { JobRecord, JobStatus, JobType } from "@/lib/jobs.types";

export const Route = createFileRoute("/_authenticated/jobs")({
  head: () => ({
    meta: [
      { title: "Background Jobs & Queue — ClauseGraph" },
      {
        name: "description",
        content: "Distributed job queue monitoring contract extractions, citation audits, and batch evaluations.",
      },
    ],
  }),
  component: BackgroundJobsPage,
});

function BackgroundJobsPage() {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [typeFilter, setTypeFilter] = useState<string>("ALL");
  const [search, setSearch] = useState("");
  const [selectedJob, setSelectedJob] = useState<JobRecord | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Poll metrics and jobs every 4 seconds
  const { data: metrics } = useQuery({
    queryKey: ["job-metrics"],
    queryFn: () => getJobMetricsFn(),
    refetchInterval: 4000,
  });

  const { data: jobData, isLoading } = useQuery({
    queryKey: ["jobs-list", statusFilter, typeFilter, search],
    queryFn: () =>
      listJobsFn({
        data: {
          status: statusFilter === "ALL" ? undefined : (statusFilter as JobStatus),
          jobType: typeFilter === "ALL" ? undefined : (typeFilter as JobType),
          search: search || undefined,
          limit: 100,
        },
      }),
    refetchInterval: 4000,
  });

  const retryMutation = useMutation({
    mutationFn: (jobId: string) => retryJobFn({ data: { jobId } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs-list"] });
      queryClient.invalidateQueries({ queryKey: ["job-metrics"] });
    },
  });

  const cancelMutation = useMutation({
    mutationFn: (jobId: string) => cancelJobFn({ data: { jobId } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs-list"] });
      queryClient.invalidateQueries({ queryKey: ["job-metrics"] });
    },
  });

  const auditMutation = useMutation({
    mutationFn: () => enqueueCitationAuditFn({ data: {} }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs-list"] });
      queryClient.invalidateQueries({ queryKey: ["job-metrics"] });
    },
  });

  const evalMutation = useMutation({
    mutationFn: () => enqueueBatchEvalFn({ data: { mode: "offline" } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs-list"] });
      queryClient.invalidateQueries({ queryKey: ["job-metrics"] });
    },
  });

  const jobs = useMemo(() => jobData?.jobs ?? [], [jobData]);

  // Reset pagination on filter/search change
  useEffect(() => {
    setCurrentPage(1);
  }, [statusFilter, typeFilter, search]);

  // Close modal when pressing Escape key
  useEffect(() => {
    if (!selectedJob) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedJob(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedJob]);

  const totalPages = Math.max(1, Math.ceil(jobs.length / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedJobs = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * pageSize;
    return jobs.slice(startIndex, startIndex + pageSize);
  }, [jobs, safeCurrentPage, pageSize]);

  return (
    <AppShell>
      <div className="w-full max-w-[1440px] mx-auto space-y-6 pb-12">
        {/* Top Header */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end pb-5 border-b-2 border-[#111111]">
          <div>
            <span className="brio-sticker bg-[#8FE3B8] text-[#111111]">
              Asynchronous Task Orchestration &middot; Pipeline
            </span>
            <h1 className="mt-3 font-display text-3xl sm:text-4xl uppercase tracking-tight text-[#111111]">
              Background Jobs &amp; Worker Queue
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-[#4A4A4A] max-w-2xl">
              Real-time monitoring for long-running AI contract extractions, citation re-verification, and batch audits.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              onClick={() => auditMutation.mutate()}
              disabled={auditMutation.isPending}
              className="brio-btn-secondary px-4 py-2 text-xs min-h-[44px] disabled:opacity-50"
            >
              {auditMutation.isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ShieldAlert className="h-3.5 w-3.5 text-[#0B7A4B]" />
              )}
              Trigger Citation Audit
            </button>
            <button
              onClick={() => evalMutation.mutate()}
              disabled={evalMutation.isPending}
              className="brio-btn-green px-4 py-2 text-xs min-h-[44px] disabled:opacity-50"
            >
              {evalMutation.isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              Trigger AI Batch Eval
            </button>
          </div>
        </div>

        {/* KPI Metrics Strip */}
        <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3 lg:grid-cols-6">
          <div className="brio-card bg-[#FFF08A] p-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#111111]">Queued</span>
              <Clock className="h-4 w-4 text-[#111111]" />
            </div>
            <div className="mt-2 text-2xl font-mono font-bold text-[#111111]">{metrics?.queuedCount ?? 0}</div>
          </div>

          <div className="brio-card bg-[#7EC8F5] p-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#111111]">Running</span>
              <Activity className="h-4 w-4 text-[#111111]" />
            </div>
            <div className="mt-2 text-2xl font-mono font-bold text-[#111111]">{metrics?.runningCount ?? 0}</div>
          </div>

          <div className="brio-card p-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#4A4A4A]">Retrying</span>
              <RotateCcw className="h-4 w-4 text-[#111111]" />
            </div>
            <div className="mt-2 text-2xl font-mono font-bold text-[#111111]">{metrics?.retryingCount ?? 0}</div>
          </div>

          <div className="brio-card bg-[#8FE3B8] p-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#111111]">Completed</span>
              <CheckCircle2 className="h-4 w-4 text-[#0B7A4B]" />
            </div>
            <div className="mt-2 text-2xl font-mono font-bold text-[#111111]">{metrics?.completedCount ?? 0}</div>
          </div>

          <div className="brio-card bg-[#FFD1E3] p-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#D9391E]">Failed</span>
              <AlertCircle className="h-4 w-4 text-[#D9391E]" />
            </div>
            <div className="mt-2 text-2xl font-mono font-bold text-[#D9391E]">{metrics?.failedCount ?? 0}</div>
          </div>

          <div className="brio-card p-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#4A4A4A]">Avg Duration</span>
              <FileText className="h-4 w-4 text-[#0B7A4B]" />
            </div>
            <div className="mt-2 text-2xl font-mono font-bold text-[#111111]">
              {metrics?.avgDurationMs ? `${(metrics.avgDurationMs / 1000).toFixed(1)}s` : "0s"}
            </div>
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="brio-card flex flex-wrap items-center justify-between gap-3 p-3.5">
          <div className="flex flex-wrap items-center gap-3 flex-1">
            <div className="relative min-w-[220px] flex-1 max-w-sm">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4A4A4A]" />
              <input
                type="text"
                placeholder="Search job ID, type, or error..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="brio-input pl-10 pr-4 text-xs"
              />
            </div>

            <div className="flex items-center gap-1.5 text-xs font-mono">
              <Select value={statusFilter} onValueChange={(val) => setStatusFilter(val)}>
                <SelectTrigger className="min-h-[40px] rounded-full border-2 border-[#111111] bg-[#FFFFFF] px-3.5 font-mono text-xs font-bold text-[#111111] cursor-pointer">
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent className="border-2 border-[#111111] bg-[#FFFFFF] text-[#111111] font-mono text-xs shadow-[4px_4px_0_#111111]">
                  <SelectItem value="ALL" className="cursor-pointer focus:bg-[#FFF08A]">All Statuses</SelectItem>
                  <SelectItem value="QUEUED" className="cursor-pointer focus:bg-[#FFF08A]">Queued</SelectItem>
                  <SelectItem value="RUNNING" className="cursor-pointer focus:bg-[#FFF08A]">Running</SelectItem>
                  <SelectItem value="RETRYING" className="cursor-pointer focus:bg-[#FFF08A]">Retrying</SelectItem>
                  <SelectItem value="COMPLETED" className="cursor-pointer focus:bg-[#FFF08A]">Completed</SelectItem>
                  <SelectItem value="FAILED" className="cursor-pointer focus:bg-[#FFF08A]">Failed</SelectItem>
                  <SelectItem value="CANCELLED" className="cursor-pointer focus:bg-[#FFF08A]">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-1.5 text-xs font-mono">
              <Select value={typeFilter} onValueChange={(val) => setTypeFilter(val)}>
                <SelectTrigger className="min-h-[40px] rounded-full border-2 border-[#111111] bg-[#FFFFFF] px-3.5 font-mono text-xs font-bold text-[#111111] cursor-pointer">
                  <SelectValue placeholder="All Job Types" />
                </SelectTrigger>
                <SelectContent className="border-2 border-[#111111] bg-[#FFFFFF] text-[#111111] font-mono text-xs shadow-[4px_4px_0_#111111]">
                  <SelectItem value="ALL" className="cursor-pointer focus:bg-[#FFF08A]">All Job Types</SelectItem>
                  <SelectItem value="CONTRACT_EXTRACTION" className="cursor-pointer focus:bg-[#FFF08A]">Contract Extraction</SelectItem>
                  <SelectItem value="CITATION_REVERIFY" className="cursor-pointer focus:bg-[#FFF08A]">Citation Re-verify</SelectItem>
                  <SelectItem value="BATCH_EVAL_RUN" className="cursor-pointer focus:bg-[#FFF08A]">Batch Evaluation</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="text-xs font-mono text-[#4A4A4A]">
            Auto-refreshing 4s &middot; <strong className="text-[#111111]">{jobs.length}</strong> tasks
          </div>
        </div>

        {/* Proportional Jobs Table */}
        <div className="brio-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b-2 border-[#111111] bg-[#FFF08A] font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#111111]">
                  <th className="px-5 py-3.5">Job ID &amp; Task Type</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Execution Progress</th>
                  <th className="px-4 py-3.5">Retries</th>
                  <th className="px-4 py-3.5">Created Time</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-[#111111]/15 text-xs">
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="py-14 text-center text-[#4A4A4A]">
                      <Loader2 className="mx-auto h-6 w-6 animate-spin text-[#0B7A4B]" />
                      <span className="mt-2 block font-mono text-xs font-bold">Loading asynchronous queue...</span>
                    </td>
                  </tr>
                ) : jobs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-14 text-center text-[#4A4A4A]">
                      <CheckCircle2 className="mx-auto h-9 w-9 text-[#0B7A4B]" />
                      <span className="mt-2 block font-bold text-[#111111]">Queue is Clear</span>
                      <span className="text-[11px] block mt-0.5">No background tasks match current search or filters.</span>
                    </td>
                  </tr>
                ) : (
                  paginatedJobs.map((j) => {
                    const isSelected = selectedJob?.id === j.id;
                    return (
                      <tr
                        key={j.id}
                        onClick={() => setSelectedJob(j)}
                        className={`group cursor-pointer transition-colors ${
                          isSelected ? "bg-[#FFF08A]/50" : "hover:bg-[#FBF6E6]"
                        }`}
                      >
                        <td className="px-5 py-4">
                          <div className="font-mono text-xs font-bold text-[#111111] group-hover:text-[#0B7A4B]">
                            {j.id.slice(0, 10)}...
                          </div>
                          <div className="text-[11px] text-[#4A4A4A] mt-0.5 flex items-center gap-1.5 font-medium">
                            <Layers className="h-3 w-3" />
                            {j.job_type}
                          </div>
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold border border-[#111111] uppercase tracking-wider ${
                              j.status === "COMPLETED"
                                ? "bg-[#8FE3B8] text-[#111111]"
                                : j.status === "RUNNING"
                                ? "bg-[#7EC8F5] text-[#111111]"
                                : j.status === "RETRYING"
                                ? "bg-[#D9B8F5] text-[#111111]"
                                : j.status === "FAILED"
                                ? "bg-[#D9391E] text-white"
                                : "bg-[#FFF08A] text-[#111111]"
                            }`}
                          >
                            {j.status === "RUNNING" && <Loader2 className="h-2.5 w-2.5 animate-spin" />}
                            {j.status}
                          </span>
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap">
                          <div className="w-28">
                            <div className="flex justify-between text-[10px] font-mono font-bold text-[#111111] mb-1">
                              <span>{j.progress}%</span>
                              <span className="truncate max-w-[80px] text-[#4A4A4A]">{j.progress_stage || "Processing"}</span>
                            </div>
                            <div className="h-2 w-full rounded-full border border-[#111111] bg-[#FFFFFF] overflow-hidden">
                              <div
                                className={`h-full ${
                                  j.status === "COMPLETED"
                                    ? "bg-[#0B7A4B]"
                                    : j.status === "FAILED"
                                    ? "bg-[#D9391E]"
                                    : "bg-[#7EC8F5]"
                                }`}
                                style={{ width: `${j.progress}%` }}
                              />
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap font-mono text-xs font-bold text-[#111111]">
                          {j.retry_count} / {j.max_retries}
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap font-mono text-[11px] text-[#4A4A4A]">
                          {new Date(j.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                        </td>

                        <td className="px-5 py-4 whitespace-nowrap text-right" onClick={(e) => e.stopPropagation()}>
                          <div className="inline-flex items-center gap-2">
                            {j.status === "FAILED" || j.status === "CANCELLED" ? (
                              <button
                                onClick={() => retryMutation.mutate(j.id)}
                                disabled={retryMutation.isPending}
                                className="brio-btn-secondary px-3 py-1 text-[11px] min-h-[36px]"
                              >
                                <RotateCcw className="h-3 w-3" /> Retry
                              </button>
                            ) : j.status === "QUEUED" || j.status === "RUNNING" ? (
                              <button
                                onClick={() => cancelMutation.mutate(j.id)}
                                disabled={cancelMutation.isPending}
                                className="inline-flex min-h-[36px] items-center gap-1 rounded-full border-2 border-[#111111] bg-[#FFD1E3] px-3 py-1 font-mono text-[11px] font-bold text-[#D9391E] hover:bg-[#D9391E] hover:text-white transition-colors cursor-pointer"
                              >
                                <XCircle className="h-3 w-3" /> Cancel
                              </button>
                            ) : null}

                            <button
                              type="button"
                              onClick={() => setSelectedJob(j)}
                              className="brio-btn-secondary px-3.5 py-1 text-[11px] min-h-[36px]"
                            >
                              Details
                              <ArrowRight className="h-3 w-3" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {jobs.length > 0 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-3.5 border-t-2 border-[#111111] bg-[#FBF6E6]">
              <div className="text-xs font-mono text-[#4A4A4A]">
                Showing{" "}
                <span className="font-bold text-[#111111]">
                  {Math.min((safeCurrentPage - 1) * pageSize + 1, jobs.length)}
                </span>{" "}
                to{" "}
                <span className="font-bold text-[#111111]">
                  {Math.min(safeCurrentPage * pageSize, jobs.length)}
                </span>{" "}
                of <span className="font-bold text-[#111111]">{jobs.length}</span> entries
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={safeCurrentPage === 1}
                  className="brio-btn-secondary px-3 py-1.5 text-xs min-h-[38px] disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Previous
                </button>

                <div className="flex items-center gap-1 font-mono text-xs">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((pg) => {
                    const isActive = pg === safeCurrentPage;
                    return (
                      <button
                        key={pg}
                        type="button"
                        onClick={() => setCurrentPage(pg)}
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
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safeCurrentPage === totalPages}
                  className="brio-btn-secondary px-3 py-1.5 text-xs min-h-[38px] disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Full Details Modal */}
        {selectedJob && typeof document !== "undefined" && createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/55"
            onClick={() => setSelectedJob(null)}
            role="dialog"
            aria-modal="true"
          >
            <div
              className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-[24px] border-2 border-[#111111] bg-[#FFFFFF] p-6 sm:p-8 shadow-[6px_6px_0_#111111] space-y-6"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setSelectedJob(null)}
                className="brio-btn-secondary absolute top-5 right-5 z-20 px-3.5 py-1.5 text-xs min-h-[40px]"
                aria-label="Close job details"
                title="Close (or press Esc)"
              >
                <span className="hidden sm:inline">Close</span>
                <X className="h-4 w-4" />
              </button>

              <div className="border-b-2 border-[#111111] pb-5 pr-20">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold border border-[#111111] uppercase tracking-wider ${
                      selectedJob.status === "COMPLETED"
                        ? "bg-[#8FE3B8] text-[#111111]"
                        : selectedJob.status === "RUNNING"
                        ? "bg-[#7EC8F5] text-[#111111]"
                        : selectedJob.status === "RETRYING"
                        ? "bg-[#D9B8F5] text-[#111111]"
                        : selectedJob.status === "FAILED"
                        ? "bg-[#D9391E] text-white"
                        : "bg-[#FFF08A] text-[#111111]"
                    }`}
                  >
                    {selectedJob.status === "RUNNING" && <Loader2 className="h-2.5 w-2.5 animate-spin" />}
                    {selectedJob.status}
                  </span>
                  <span className="font-mono text-xs font-bold text-[#0B7A4B]">{selectedJob.job_type}</span>
                </div>
                <h2 className="mt-2 text-2xl font-display uppercase text-[#111111]">
                  Job Execution Inspector
                </h2>
                <div className="mt-1 font-mono text-xs text-[#4A4A4A] break-all">
                  ID: {selectedJob.id}
                </div>
              </div>

              <div className="space-y-5 text-xs">
                <div className="rounded-[18px] border-2 border-[#111111] bg-[#FBF6E6] p-4 space-y-2">
                  <div className="flex items-center justify-between font-mono text-xs">
                    <span className="text-[#4A4A4A]">Current Stage:</span>
                    <span className="font-bold text-[#111111]">{selectedJob.progress_stage || "Queued in runner"}</span>
                  </div>
                  <div className="h-3 w-full rounded-full border-2 border-[#111111] bg-[#FFFFFF] overflow-hidden">
                    <div
                      className={`h-full ${
                        selectedJob.status === "COMPLETED"
                          ? "bg-[#0B7A4B]"
                          : selectedJob.status === "FAILED"
                          ? "bg-[#D9391E]"
                          : "bg-[#7EC8F5]"
                      }`}
                      style={{ width: `${selectedJob.progress}%` }}
                    />
                  </div>
                  <div className="text-right font-mono text-[11px] font-bold text-[#111111]">
                    {selectedJob.progress}% completed
                  </div>
                </div>

                {selectedJob.error_message && (
                  <div className="rounded-[18px] border-2 border-[#111111] bg-[#FFD1E3] p-4 text-[#111111]">
                    <div className="font-bold text-[#D9391E] flex items-center gap-1.5 mb-2 text-xs">
                      <AlertCircle className="h-4 w-4" />
                      Execution Error Diagnostic:
                    </div>
                    <div className="font-mono text-[11px] whitespace-pre-wrap bg-[#FFFFFF] p-3 rounded-xl border-2 border-[#111111]">
                      {selectedJob.error_message}
                    </div>
                  </div>
                )}

                <div>
                  <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-[#111111] mb-1.5">
                    <Terminal className="h-3.5 w-3.5 text-[#0B7A4B]" />
                    Invocation Payload:
                  </div>
                  <pre className="max-h-48 overflow-auto rounded-[16px] border-2 border-[#111111] bg-[#FBF6E6] p-3.5 font-mono text-[11px] text-[#111111]">
                    {JSON.stringify(selectedJob.payload, null, 2)}
                  </pre>
                </div>

                {selectedJob.result && (
                  <div>
                    <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-[#111111] mb-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#0B7A4B]" />
                      Execution Result Output:
                    </div>
                    <pre className="max-h-56 overflow-auto rounded-[16px] border-2 border-[#111111] bg-[#8FE3B8]/30 p-3.5 font-mono text-[11px] text-[#111111]">
                      {JSON.stringify(selectedJob.result, null, 2)}
                    </pre>
                  </div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t-2 border-[#111111] font-mono text-[11px]">
                  <div className="rounded-xl border-2 border-[#111111] bg-[#FBF6E6] p-3">
                    <span className="text-[#4A4A4A] block text-[10px] font-bold uppercase">Started</span>
                    <span className="font-bold text-[#111111]">
                      {selectedJob.started_at ? new Date(selectedJob.started_at).toLocaleTimeString() : "—"}
                    </span>
                  </div>
                  <div className="rounded-xl border-2 border-[#111111] bg-[#FBF6E6] p-3">
                    <span className="text-[#4A4A4A] block text-[10px] font-bold uppercase">Finished</span>
                    <span className="font-bold text-[#111111]">
                      {selectedJob.completed_at ? new Date(selectedJob.completed_at).toLocaleTimeString() : "—"}
                    </span>
                  </div>
                  <div className="rounded-xl border-2 border-[#111111] bg-[#FBF6E6] p-3">
                    <span className="text-[#4A4A4A] block text-[10px] font-bold uppercase">Locked By</span>
                    <span className="font-bold text-[#111111] truncate block">
                      {selectedJob.locked_by || "—"}
                    </span>
                  </div>
                  <div className="rounded-xl border-2 border-[#111111] bg-[#FBF6E6] p-3">
                    <span className="text-[#4A4A4A] block text-[10px] font-bold uppercase">Retries</span>
                    <span className="font-bold text-[#111111]">
                      {selectedJob.retry_count} / {selectedJob.max_retries}
                    </span>
                  </div>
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
