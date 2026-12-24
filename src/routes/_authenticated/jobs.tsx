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
        content:
          "Distributed job queue monitoring contract extractions, citation audits, and batch evaluations.",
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
      <div className="w-full max-w-[1280px] mx-auto space-y-6 pb-12">
        {/* Top Header */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end pb-5 border-b border-[#DEDBD1]">
          <div>
            <h1 className="font-editorial text-[28px] sm:text-[34px] leading-[1.12] tracking-tight text-[#082738]">
              Background Jobs &amp; Worker Queue
            </h1>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              onClick={() => auditMutation.mutate()}
              disabled={auditMutation.isPending}
              className="coastal-pill-outline px-4 py-2 text-[12px] font-medium min-h-[44px] inline-flex items-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {auditMutation.isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ShieldAlert className="h-3.5 w-3.5 text-[#082738]" />
              )}
              Trigger Citation Audit
            </button>
            <button
              onClick={() => evalMutation.mutate()}
              disabled={evalMutation.isPending}
              className="coastal-pill-btn px-4 py-2 text-[12px] font-medium min-h-[44px] inline-flex items-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {evalMutation.isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              Run offline benchmark
            </button>
          </div>
        </div>

        {/* KPI Metrics Strip */}
        <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3 lg:grid-cols-6">
          <div className="rounded-[12px] border border-[#DEDBD1] bg-[#F4E5C3] p-4">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-medium text-[#082738]">Queued</span>
              <Clock className="h-4 w-4 text-[#082738]/75" />
            </div>
            <div className="mt-2 stat-number text-[24px] text-[#082738]">
              {metrics?.queuedCount ?? 0}
            </div>
          </div>

          <div className="rounded-[12px] border border-[#DEDBD1] bg-[#C4E0EB] p-4">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-medium text-[#082738]">Running</span>
              <Activity className="h-4 w-4 text-[#082738]/75" />
            </div>
            <div className="mt-2 stat-number text-[24px] text-[#082738]">
              {metrics?.runningCount ?? 0}
            </div>
          </div>

          <div className="coastal-card p-4">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-medium text-[#082738]/70">Retrying</span>
              <RotateCcw className="h-4 w-4 text-[#082738]/70" />
            </div>
            <div className="mt-2 stat-number text-[24px] text-[#082738]">
              {metrics?.retryingCount ?? 0}
            </div>
          </div>

          <div className="rounded-[12px] border border-[#DEDBD1] bg-[#C7E3DE] p-4">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-medium text-[#082738]">Completed</span>
              <CheckCircle2 className="h-4 w-4 text-[#082738]" />
            </div>
            <div className="mt-2 stat-number text-[24px] text-[#082738]">
              {metrics?.completedCount ?? 0}
            </div>
          </div>

          <div className="on-navy rounded-[12px] border border-[#082738] bg-[#082738] p-4 text-[#FDF8EC]">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-medium text-[#FDF8EC]/85">Failed</span>
              <AlertCircle className="h-4 w-4 text-[#F4E5C3]" />
            </div>
            <div className="mt-2 stat-number text-[24px] text-[#FDF8EC]">
              {metrics?.failedCount ?? 0}
            </div>
          </div>

          <div className="coastal-card p-4">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-medium text-[#082738]/70">Avg duration</span>
              <FileText className="h-4 w-4 text-[#082738]/70" />
            </div>
            <div className="mt-2 stat-number text-[24px] text-[#082738]">
              {metrics?.avgDurationMs ? `${(metrics.avgDurationMs / 1000).toFixed(1)}s` : "0s"}
            </div>
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="coastal-card flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="flex flex-wrap items-center gap-3 flex-1">
            <div className="relative min-w-[200px] flex-1 max-w-sm">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#082738]/55" />
              <input
                type="text"
                placeholder="Search job ID, type, or error..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="coastal-input w-full pl-10 pr-4 text-[13px]"
              />
            </div>

            <div className="flex items-center gap-1.5 text-[12px]">
              <Select value={statusFilter} onValueChange={(val) => setStatusFilter(val)}>
                <SelectTrigger className="min-h-[40px] rounded-full border border-[#DEDBD1] bg-[#FDF8EC] px-3.5 text-[12px] font-medium text-[#082738] cursor-pointer">
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent className="border border-[#DEDBD1] bg-[#FDF8EC] text-[#082738] text-[12px]">
                  <SelectItem value="ALL" className="cursor-pointer focus:bg-[#F4E5C3]">
                    All Statuses
                  </SelectItem>
                  <SelectItem value="QUEUED" className="cursor-pointer focus:bg-[#F4E5C3]">
                    Queued
                  </SelectItem>
                  <SelectItem value="RUNNING" className="cursor-pointer focus:bg-[#F4E5C3]">
                    Running
                  </SelectItem>
                  <SelectItem value="RETRYING" className="cursor-pointer focus:bg-[#F4E5C3]">
                    Retrying
                  </SelectItem>
                  <SelectItem value="COMPLETED" className="cursor-pointer focus:bg-[#F4E5C3]">
                    Completed
                  </SelectItem>
                  <SelectItem value="FAILED" className="cursor-pointer focus:bg-[#F4E5C3]">
                    Failed
                  </SelectItem>
                  <SelectItem value="CANCELLED" className="cursor-pointer focus:bg-[#F4E5C3]">
                    Cancelled
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-1.5 text-[12px]">
              <Select value={typeFilter} onValueChange={(val) => setTypeFilter(val)}>
                <SelectTrigger className="min-h-[40px] rounded-full border border-[#DEDBD1] bg-[#FDF8EC] px-3.5 text-[12px] font-medium text-[#082738] cursor-pointer">
                  <SelectValue placeholder="All Job Types" />
                </SelectTrigger>
                <SelectContent className="border border-[#DEDBD1] bg-[#FDF8EC] text-[#082738] text-[12px]">
                  <SelectItem value="ALL" className="cursor-pointer focus:bg-[#F4E5C3]">
                    All Job Types
                  </SelectItem>
                  <SelectItem
                    value="CONTRACT_EXTRACTION"
                    className="cursor-pointer focus:bg-[#F4E5C3]"
                  >
                    Contract Extraction
                  </SelectItem>
                  <SelectItem
                    value="CITATION_REVERIFY"
                    className="cursor-pointer focus:bg-[#F4E5C3]"
                  >
                    Citation Re-verify
                  </SelectItem>
                  <SelectItem value="BATCH_EVAL_RUN" className="cursor-pointer focus:bg-[#F4E5C3]">
                    Batch Evaluation
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="text-[12px] font-mono text-[#082738]/70">
            <strong className="text-[#082738]">{jobs.length}</strong> tasks
          </div>
        </div>

        {/* Proportional Jobs Table */}
        <div className="coastal-card overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead>
                <tr className="border-b border-[#DEDBD1] bg-[#EEEBE5]/70 text-[12px] font-medium text-[#082738]/75">
                  <th className="px-5 py-3.5">Job ID &amp; Task Type</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Execution Progress</th>
                  <th className="px-4 py-3.5">Retries</th>
                  <th className="px-4 py-3.5">Created Time</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DEDBD1] text-[13px]">
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="py-14 text-center text-[#082738]/65">
                      <Loader2 className="mx-auto h-6 w-6 animate-spin text-[#082738]" />
                      <span className="mt-2 block font-mono text-[12px]">
                        Loading asynchronous queue...
                      </span>
                    </td>
                  </tr>
                ) : jobs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-14 text-center text-[#082738]/65">
                      <CheckCircle2 className="mx-auto h-8 w-8 text-[#082738]" />
                      <span className="mt-2 font-editorial text-[18px] block text-[#082738]">
                        Queue is clear
                      </span>
                      <span className="text-[12px] block mt-0.5">
                        No background tasks match current search or filters.
                      </span>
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
                          isSelected ? "bg-[#F4E5C3]/35" : "hover:bg-[#EEEBE5]/50"
                        }`}
                      >
                        <td className="px-5 py-4">
                          <div className="font-mono text-[12px] font-semibold text-[#082738]">
                            {j.id.slice(0, 10)}...
                          </div>
                          <div className="text-[12px] text-[#082738]/70 mt-0.5 flex items-center gap-1.5">
                            <Layers className="h-3 w-3" />
                            {j.job_type}
                          </div>
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium border ${
                              j.status === "COMPLETED"
                                ? "bg-[#C7E3DE] text-[#082738] border-[#DEDBD1]"
                                : j.status === "RUNNING"
                                  ? "bg-[#C4E0EB] text-[#082738] border-[#DEDBD1]"
                                  : j.status === "RETRYING"
                                    ? "bg-[#EEEBE5] text-[#082738] border-[#DEDBD1]"
                                    : j.status === "FAILED"
                                      ? "on-navy bg-[#082738] text-[#FDF8EC] border-[#082738]"
                                      : "bg-[#F4E5C3] text-[#082738] border-[#DEDBD1]"
                            }`}
                          >
                            {j.status === "RUNNING" && (
                              <Loader2 className="h-2.5 w-2.5 animate-spin" />
                            )}
                            {j.status}
                          </span>
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap">
                          <div className="w-28">
                            <div className="flex justify-between text-[11px] font-mono text-[#082738] mb-1">
                              <span>{j.progress}%</span>
                            </div>
                            <div className="h-2 w-full rounded-full border border-[#DEDBD1] bg-[#EEEBE5] overflow-hidden">
                              <div
                                className={`h-full ${
                                  j.status === "COMPLETED"
                                    ? "bg-[#082738]"
                                    : j.status === "FAILED"
                                      ? "bg-[#082738]"
                                      : "bg-[#082738]/65"
                                }`}
                                style={{ width: `${j.progress}%` }}
                              />
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap font-mono text-[12px] font-medium text-[#082738]">
                          {j.retry_count} / {j.max_retries}
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap font-mono text-[12px] text-[#082738]/70">
                          {new Date(j.created_at).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                            second: "2-digit",
                          })}
                        </td>

                        <td
                          className="px-5 py-4 whitespace-nowrap text-right"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex items-center gap-2">
                            {j.status === "FAILED" || j.status === "CANCELLED" ? (
                              <button
                                onClick={() => retryMutation.mutate(j.id)}
                                disabled={retryMutation.isPending}
                                className="coastal-pill-outline px-3 py-1 text-[12px] font-medium min-h-[36px] inline-flex items-center gap-1 cursor-pointer"
                              >
                                <RotateCcw className="h-3 w-3" /> Retry
                              </button>
                            ) : j.status === "QUEUED" || j.status === "RUNNING" ? (
                              <button
                                onClick={() => cancelMutation.mutate(j.id)}
                                disabled={cancelMutation.isPending}
                                className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-[#DEDBD1] bg-[#F4E5C3] px-3 py-1 text-[12px] font-medium text-[#082738] hover:bg-[#082738] hover:text-[#FDF8EC] transition-colors cursor-pointer"
                              >
                                <XCircle className="h-3 w-3" /> Cancel
                              </button>
                            ) : null}

                            <button
                              type="button"
                              onClick={() => setSelectedJob(j)}
                              className="coastal-pill-outline px-3.5 py-1 text-[12px] font-medium min-h-[36px] inline-flex items-center gap-1 cursor-pointer"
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
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-3.5 border-t border-[#DEDBD1] bg-[#EEEBE5]/40">
              <div className="text-[12px] font-mono text-[#082738]/70">
                Showing{" "}
                <span className="font-semibold text-[#082738]">
                  {Math.min((safeCurrentPage - 1) * pageSize + 1, jobs.length)}
                </span>{" "}
                to{" "}
                <span className="font-semibold text-[#082738]">
                  {Math.min(safeCurrentPage * pageSize, jobs.length)}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={safeCurrentPage === 1}
                  className="coastal-pill-outline px-3 py-1.5 text-[12px] font-medium min-h-[38px] inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Previous
                </button>

                <div className="flex items-center gap-1 font-mono text-[12px]">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((pg) => {
                    const isActive = pg === safeCurrentPage;
                    return (
                      <button
                        key={pg}
                        type="button"
                        onClick={() => setCurrentPage(pg)}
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
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safeCurrentPage === totalPages}
                  className="coastal-pill-outline px-3 py-1.5 text-[12px] font-medium min-h-[38px] inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Full Details Modal */}
        {selectedJob &&
          typeof document !== "undefined" &&
          createPortal(
            <div
              className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-[#082738]/55"
              onClick={() => setSelectedJob(null)}
              role="dialog"
              aria-modal="true"
            >
              <div
                className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-[16px] border border-[#DEDBD1] bg-[#FDF8EC] p-6 sm:p-8 space-y-6"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => setSelectedJob(null)}
                  className="coastal-pill-outline absolute top-5 right-5 z-20 px-3.5 py-1.5 text-[12px] font-medium min-h-[40px] inline-flex items-center gap-1.5 cursor-pointer"
                  aria-label="Close job details"
                  title="Close (or press Esc)"
                >
                  <span className="hidden sm:inline">Close</span>
                  <X className="h-4 w-4" />
                </button>

                <div className="border-b border-[#DEDBD1] pb-5 pr-20">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium border ${
                        selectedJob.status === "COMPLETED"
                          ? "bg-[#C7E3DE] text-[#082738] border-[#DEDBD1]"
                          : selectedJob.status === "RUNNING"
                            ? "bg-[#C4E0EB] text-[#082738] border-[#DEDBD1]"
                            : selectedJob.status === "RETRYING"
                              ? "bg-[#EEEBE5] text-[#082738] border-[#DEDBD1]"
                              : selectedJob.status === "FAILED"
                                ? "on-navy bg-[#082738] text-[#FDF8EC] border-[#082738]"
                                : "bg-[#F4E5C3] text-[#082738] border-[#DEDBD1]"
                      }`}
                    >
                      {selectedJob.status === "RUNNING" && (
                        <Loader2 className="h-2.5 w-2.5 animate-spin" />
                      )}
                      {selectedJob.status}
                    </span>
                    <span className="font-mono text-[12px] font-semibold text-[#082738]">
                      {selectedJob.job_type}
                    </span>
                  </div>
                  <h2 className="mt-2 font-editorial text-[24px] text-[#082738]">
                    Job execution inspector
                  </h2>
                  <div className="mt-1 font-mono text-[12px] text-[#082738]/65 break-all">
                    ID: {selectedJob.id}
                  </div>
                </div>

                <div className="space-y-5 text-[13px]">
                  <div className="rounded-[12px] border border-[#DEDBD1] bg-[#EEEBE5]/60 p-4 space-y-2">
                    <div className="flex items-center justify-between font-mono text-[12px]">
                      <span className="text-[#082738]/70">Current stage:</span>
                      <span className="font-semibold text-[#082738]">
                        {selectedJob.progress_stage || "Queued in runner"}
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full border border-[#DEDBD1] bg-[#FDF8EC] overflow-hidden">
                      <div
                        className={`h-full ${
                          selectedJob.status === "COMPLETED"
                            ? "bg-[#082738]"
                            : selectedJob.status === "FAILED"
                              ? "bg-[#082738]"
                              : "bg-[#082738]/65"
                        }`}
                        style={{ width: `${selectedJob.progress}%` }}
                      />
                    </div>
                    <div className="text-right font-mono text-[11px] font-medium text-[#082738]">
                      {selectedJob.progress}% completed
                    </div>
                  </div>

                  {selectedJob.error_message && (
                    <div className="rounded-[12px] border border-[#082738]/25 bg-[#F4E5C3] p-4 text-[#082738]">
                      <div className="font-semibold text-[#082738] flex items-center gap-1.5 mb-2 text-[12px]">
                        <AlertCircle className="h-4 w-4" />
                        Execution error diagnostic
                      </div>
                      <div className="font-mono text-[12px] whitespace-pre-wrap bg-[#FDF8EC] p-3 rounded-[8px] border border-[#DEDBD1]">
                        {selectedJob.error_message}
                      </div>
                    </div>
                  )}

                  <div>
                    <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#082738] mb-1.5">
                      <Terminal className="h-3.5 w-3.5 text-[#082738]" />
                      Invocation payload
                    </div>
                    <pre className="max-h-48 overflow-auto rounded-[12px] border border-[#DEDBD1] bg-[#EEEBE5]/60 p-3.5 font-mono text-[12px] text-[#082738]">
                      {JSON.stringify(selectedJob.payload, null, 2)}
                    </pre>
                  </div>

                  {selectedJob.result != null && (
                    <div>
                      <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#082738] mb-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#082738]" />
                        Execution result output
                      </div>
                      <pre className="max-h-56 overflow-auto rounded-[12px] border border-[#DEDBD1] bg-[#C7E3DE]/40 p-3.5 font-mono text-[12px] text-[#082738]">
                        {JSON.stringify(selectedJob.result, null, 2)}
                      </pre>
                    </div>
                  )}

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-[#DEDBD1] font-mono text-[12px]">
                    <div className="rounded-[10px] border border-[#DEDBD1] bg-[#EEEBE5]/60 p-3">
                      <span className="text-[#082738]/65 block text-[11px]">Started</span>
                      <span className="font-semibold text-[#082738]">
                        {selectedJob.started_at
                          ? new Date(selectedJob.started_at).toLocaleTimeString()
                          : "—"}
                      </span>
                    </div>
                    <div className="rounded-[10px] border border-[#DEDBD1] bg-[#EEEBE5]/60 p-3">
                      <span className="text-[#082738]/65 block text-[11px]">Finished</span>
                      <span className="font-semibold text-[#082738]">
                        {selectedJob.completed_at
                          ? new Date(selectedJob.completed_at).toLocaleTimeString()
                          : "—"}
                      </span>
                    </div>
                    <div className="rounded-[10px] border border-[#DEDBD1] bg-[#EEEBE5]/60 p-3">
                      <span className="text-[#082738]/65 block text-[11px]">Locked By</span>
                      <span className="font-semibold text-[#082738] truncate block">
                        {selectedJob.locked_by || "—"}
                      </span>
                    </div>
                    <div className="rounded-[10px] border border-[#DEDBD1] bg-[#EEEBE5]/60 p-3">
                      <span className="text-[#082738]/65 block text-[11px]">Retries</span>
                      <span className="font-semibold text-[#082738]">
                        {selectedJob.retry_count} / {selectedJob.max_retries}
                      </span>
                    </div>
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
