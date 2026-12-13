import { useState, useMemo, useEffect } from "react";
import { createPortal } from "react-dom";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  UserCheck,
  ShieldAlert,
  ShieldCheck,
  Clock,
  AlertTriangle,
  XCircle,
  CheckCircle2,
  Filter,
  Search,
  ExternalLink,
  ChevronRight,
  ChevronLeft,
  User,
  Calendar,
  AlertOctagon,
  RefreshCw,
  FileText,
  CornerDownRight,
  MessageSquare,
  Sparkles,
  GitCompare,
  History,
  FileCode2,
  Table as TableIcon,
  Columns2,
  SlidersHorizontal,
  ArrowRight,
  X,
} from "lucide-react";
import { AppShell } from "@/components/clausegraph/AppShell";
import { RouteError } from "@/components/clausegraph/RouteError";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import {
  listReviewTasksFn,
  getReviewStatsFn,
  assignReviewTaskFn,
  submitReviewDecisionFn,
} from "@/lib/review.functions";
import type {
  ReviewDecisionAction,
  ReviewQueueStats,
  ReviewRiskLevel,
  ReviewStatus,
  ReviewTask,
} from "@/lib/review.types";

export const Route = createFileRoute("/_authenticated/review-queue")({
  head: () => ({
    meta: [
      { title: "Human Review Queue — ClauseGraph" },
      {
        name: "description",
        content:
          "Human-in-the-loop compliance review queue for unverified citations, superseded acts, and critical legal flags.",
      },
    ],
  }),
  loader: async () => {
    return Promise.all([
      listReviewTasksFn({ data: { status: "ALL", limit: 50 } }),
      getReviewStatsFn(),
    ]);
  },
  component: ReviewQueuePage,
  errorComponent: ({ error, reset }) => (
    <RouteError title="Review Queue unavailable" error={error} reset={reset} />
  ),
});

const STATUS_BADGES: Record<
  ReviewStatus,
  { label: string; badge: string; icon: typeof Clock }
> = {
  PENDING_REVIEW: {
    label: "Pending Review",
    badge: "border-[#DEDBD1] bg-[#F4E5C3] text-[#082738]",
    icon: Clock,
  },
  IN_REVIEW: {
    label: "In Review",
    badge: "border-[#DEDBD1] bg-[#C4E0EB] text-[#082738]",
    icon: User,
  },
  NEEDS_CORRECTION: {
    label: "Needs Correction",
    badge: "border-[#082738]/25 bg-[#F4E5C3] text-[#082738]",
    icon: AlertTriangle,
  },
  APPROVED: {
    label: "Approved",
    badge: "border-[#DEDBD1] bg-[#C7E3DE] text-[#082738]",
    icon: CheckCircle2,
  },
  REJECTED: {
    label: "Rejected",
    badge: "on-navy border-[#082738] bg-[#082738] text-[#FDF8EC]",
    icon: XCircle,
  },
};

const RISK_BADGES: Record<ReviewRiskLevel, string> = {
  critical: "on-navy border-[#082738] bg-[#082738] text-[#FDF8EC]",
  high: "border-[#082738]/30 bg-[#F4E5C3] text-[#082738]",
  medium: "border-[#DEDBD1] bg-[#EEEBE5] text-[#082738]",
  low: "border-[#DEDBD1] bg-[#C7E3DE] text-[#082738]",
};

type ViewMode = "table" | "split";

function ReviewQueuePage() {
  const [initialData, initialStats] = Route.useLoaderData();
  const initialTaskList: ReviewTask[] = Array.isArray(initialData)
    ? initialData
    : initialData?.tasks || [];

  const [tasks, setTasks] = useState<ReviewTask[]>(initialTaskList);
  const [stats, setStats] = useState<ReviewQueueStats>(
    initialStats || {
      totalPending: 0,
      totalInReview: 0,
      totalNeedsCorrection: 0,
      totalApproved: 0,
      totalRejected: 0,
      highRiskCount: 0,
    }
  );

  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(
    initialTaskList[0]?.id || null
  );
  const [statusFilter, setStatusFilter] = useState<ReviewStatus | "ALL">("ALL");
  const [riskFilter, setRiskFilter] = useState<ReviewRiskLevel | "ALL">("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("table");

  // Drawer / Inspection open state (for table view modal/drawer)
  const [isDetailDrawerOpen, setIsDetailDrawerOpen] = useState(false);

  // Inspector Sub-Tabs: "content" | "diff" | "audit"
  const [inspectorTab, setInspectorTab] = useState<"content" | "diff" | "audit">("content");

  // Decision Form State
  const [decisionAction, setDecisionAction] = useState<ReviewDecisionAction | null>(null);
  const [decisionReason, setDecisionReason] = useState("");
  const [proposedCorrection, setProposedCorrection] = useState("");
  const [decisionError, setDecisionError] = useState<string | null>(null);
  const [isSubmittingDecision, setIsSubmittingDecision] = useState(false);

  // Server actions
  const listTasksAction = useServerFn(listReviewTasksFn);
  const getStatsAction = useServerFn(getReviewStatsFn);
  const assignTaskAction = useServerFn(assignReviewTaskFn);
  const submitDecisionAction = useServerFn(submitReviewDecisionFn);

  async function refreshQueue() {
    setIsLoading(true);
    try {
      const [res, newStats] = await Promise.all([
        listTasksAction({ data: { status: "ALL", limit: 50 } }),
        getStatsAction(),
      ]);
      const taskList: ReviewTask[] = Array.isArray(res) ? res : res?.tasks || [];
      setTasks(taskList);
      setStats(newStats);
      if (taskList.length > 0 && !taskList.some((t) => t.id === selectedTaskId)) {
        setSelectedTaskId(taskList[0].id);
      }
    } catch (err) {
      console.error("[Review Queue Refresh Error]", err);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleAssign(taskId: string, currentAssignedTo: string | null) {
    try {
      const isClaim = !currentAssignedTo;
      const updated = await assignTaskAction({
        data: {
          taskId,
          assignToUserId: isClaim ? "CLAIM_ME" : null,
        },
      });
      setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
    } catch (err: any) {
      alert(err.message || "Failed to assign review task");
    }
  }

  async function handleDecisionSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedTaskId || !decisionAction) return;

    if (!decisionReason || decisionReason.trim().length < 5) {
      setDecisionError("A substantive legal justification (at least 5 characters) is required.");
      return;
    }

    if (decisionAction === "REQUEST_CORRECTION" && (!proposedCorrection || proposedCorrection.trim().length < 5)) {
      setDecisionError("Please provide the proposed corrected statutory language.");
      return;
    }

    setIsSubmittingDecision(true);
    setDecisionError(null);

    try {
      const updated = await submitDecisionAction({
        data: {
          taskId: selectedTaskId,
          action: decisionAction,
          reason: decisionReason.trim(),
          proposedCorrections: proposedCorrection.trim() || undefined,
        },
      });

      setTasks((prev) => prev.map((t) => (t.id === selectedTaskId ? updated : t)));
      setDecisionAction(null);
      setDecisionReason("");
      setProposedCorrection("");
      const newStats = await getStatsAction();
      setStats(newStats);
    } catch (err: any) {
      setDecisionError(err.message || "Failed to submit review determination");
    } finally {
      setIsSubmittingDecision(false);
    }
  }

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Reset to page 1 whenever filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [statusFilter, riskFilter, searchTerm]);

  // Close modal when pressing Escape key
  useEffect(() => {
    if (!isDetailDrawerOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsDetailDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isDetailDrawerOpen]);

  const selectedTask = useMemo(
    () => tasks.find((t) => t.id === selectedTaskId) || null,
    [tasks, selectedTaskId]
  );

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      if (statusFilter !== "ALL" && t.status !== statusFilter) return false;
      if (riskFilter !== "ALL" && t.riskLevel !== riskFilter) return false;
      if (
        searchTerm &&
        !t.title.toLowerCase().includes(searchTerm.toLowerCase()) &&
        !t.originalAiResponse.toLowerCase().includes(searchTerm.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [tasks, statusFilter, riskFilter, searchTerm]);

  const totalPages = Math.max(1, Math.ceil(filteredTasks.length / pageSize));

  // Ensure current page does not exceed total pages
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedTasks = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * pageSize;
    return filteredTasks.slice(startIndex, startIndex + pageSize);
  }, [filteredTasks, safeCurrentPage, pageSize]);

  function openTaskDetail(taskId: string) {
    setSelectedTaskId(taskId);
    setDecisionAction(null);
    setDecisionError(null);
    setIsDetailDrawerOpen(true);
  }

  return (
    <AppShell>
      <div className="w-full max-w-[1280px] mx-auto space-y-6 pb-12">
        {/* Executive Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#DEDBD1]">
          <div>
            <h1 className="font-editorial text-[28px] sm:text-[34px] leading-[1.12] tracking-tight text-[#082738]">
              Compliance review queue
            </h1>
            <p className="mt-1.5 text-[14px] text-[#082738]/70">
              Human-in-the-loop verification for flagged statutory citations and high-risk counsel items.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 rounded-full border border-[#DEDBD1] bg-[#EEEBE5] p-1 text-[12px] font-medium">
              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`flex min-h-[38px] items-center gap-1.5 px-3.5 py-1.5 rounded-full transition-colors cursor-pointer ${
                  viewMode === "table"
                    ? "on-navy bg-[#082738] text-[#FDF8EC]"
                    : "text-[#082738] hover:bg-[#FDF8EC]"
                }`}
              >
                <TableIcon className="h-3.5 w-3.5" />
                Table View
              </button>
              <button
                type="button"
                onClick={() => setViewMode("split")}
                className={`flex min-h-[38px] items-center gap-1.5 px-3.5 py-1.5 rounded-full transition-colors cursor-pointer ${
                  viewMode === "split"
                    ? "on-navy bg-[#082738] text-[#FDF8EC]"
                    : "text-[#082738] hover:bg-[#FDF8EC]"
                }`}
              >
                <Columns2 className="h-3.5 w-3.5" />
                Split Screen
              </button>
            </div>

            <button
              type="button"
              onClick={refreshQueue}
              disabled={isLoading}
              className="coastal-pill-outline px-4 py-2 text-[12px] font-medium min-h-[44px] inline-flex items-center gap-2 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 text-[#082738] ${isLoading ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        </div>

        {/* KPI Metric Ribbon */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          <div className="rounded-[12px] border border-[#DEDBD1] bg-[#F4E5C3] p-4">
            <div className="flex items-center justify-between text-[#082738]">
              <span className="text-[12px] font-medium">Pending review</span>
              <Clock className="h-4 w-4 text-[#082738]/75" />
            </div>
            <div className="mt-2 stat-number text-[26px] text-[#082738]">
              {stats.totalPending}
            </div>
          </div>

          <div className="rounded-[12px] border border-[#DEDBD1] bg-[#C4E0EB] p-4">
            <div className="flex items-center justify-between text-[#082738]">
              <span className="text-[12px] font-medium">In review</span>
              <User className="h-4 w-4 text-[#082738]/75" />
            </div>
            <div className="mt-2 stat-number text-[26px] text-[#082738]">
              {stats.totalInReview}
            </div>
          </div>

          <div className="coastal-card p-4">
            <div className="flex items-center justify-between text-[#082738]">
              <span className="text-[12px] font-medium">Corrections</span>
              <AlertTriangle className="h-4 w-4 text-[#082738]/75" />
            </div>
            <div className="mt-2 stat-number text-[26px] text-[#082738]">
              {stats.totalNeedsCorrection}
            </div>
          </div>

          <div className="on-navy rounded-[12px] border border-[#082738] bg-[#082738] p-4 text-[#FDF8EC]">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-medium text-[#FDF8EC]/85">High risk</span>
              <AlertOctagon className="h-4 w-4 text-[#F4E5C3]" />
            </div>
            <div className="mt-2 stat-number text-[26px] text-[#FDF8EC]">
              {stats.highRiskCount}
            </div>
          </div>

          <div className="rounded-[12px] border border-[#DEDBD1] bg-[#C7E3DE] p-4 col-span-2 sm:col-span-1">
            <div className="flex items-center justify-between text-[#082738]">
              <span className="text-[12px] font-medium">Approved</span>
              <CheckCircle2 className="h-4 w-4 text-[#082738]" />
            </div>
            <div className="mt-2 stat-number text-[26px] text-[#082738]">
              {stats.totalApproved}
            </div>
          </div>
        </div>

        {/* Search & Filter Strip */}
        <div className="coastal-card flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="flex flex-wrap items-center gap-3 flex-1">
            <div className="relative min-w-[200px] flex-1 max-w-sm">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#082738]/55" />
              <input
                type="text"
                placeholder="Search citation or response..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="coastal-input w-full pl-10 pr-4 text-[13px]"
              />
            </div>

            <div className="flex items-center gap-1.5 text-[12px]">
              <Filter className="h-4 w-4 text-[#082738]/60 mr-1" />
              <Select value={statusFilter} onValueChange={(val) => setStatusFilter(val as any)}>
                <SelectTrigger className="min-h-[40px] rounded-full border border-[#DEDBD1] bg-[#FDF8EC] px-3.5 text-[12px] font-medium text-[#082738] cursor-pointer">
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent className="border border-[#DEDBD1] bg-[#FDF8EC] text-[#082738] text-[12px]">
                  <SelectItem value="ALL" className="cursor-pointer focus:bg-[#F4E5C3]">All Statuses</SelectItem>
                  <SelectItem value="PENDING_REVIEW" className="cursor-pointer focus:bg-[#F4E5C3]">Pending Review</SelectItem>
                  <SelectItem value="IN_REVIEW" className="cursor-pointer focus:bg-[#F4E5C3]">In Review</SelectItem>
                  <SelectItem value="NEEDS_CORRECTION" className="cursor-pointer focus:bg-[#F4E5C3]">Needs Correction</SelectItem>
                  <SelectItem value="APPROVED" className="cursor-pointer focus:bg-[#F4E5C3]">Approved</SelectItem>
                  <SelectItem value="REJECTED" className="cursor-pointer focus:bg-[#F4E5C3]">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-1.5 text-[12px]">
              <Select value={riskFilter} onValueChange={(val) => setRiskFilter(val as any)}>
                <SelectTrigger className="min-h-[40px] rounded-full border border-[#DEDBD1] bg-[#FDF8EC] px-3.5 text-[12px] font-medium text-[#082738] cursor-pointer">
                  <SelectValue placeholder="All Risk Levels" />
                </SelectTrigger>
                <SelectContent className="border border-[#DEDBD1] bg-[#FDF8EC] text-[#082738] text-[12px]">
                  <SelectItem value="ALL" className="cursor-pointer focus:bg-[#F4E5C3]">All Risk Levels</SelectItem>
                  <SelectItem value="high" className="cursor-pointer focus:bg-[#F4E5C3]">High Risk</SelectItem>
                  <SelectItem value="medium" className="cursor-pointer focus:bg-[#F4E5C3]">Medium Risk</SelectItem>
                  <SelectItem value="low" className="cursor-pointer focus:bg-[#F4E5C3]">Low Risk</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="text-[12px] font-mono text-[#082738]/70">
            Showing <strong className="text-[#082738]">{filteredTasks.length}</strong> of {tasks.length} tasks
          </div>
        </div>

        {/* VIEW MODE 1: PROPORTIONAL TABLE */}
        {viewMode === "table" ? (
          <div className="coastal-card overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13px]">
                <thead>
                  <tr className="border-b border-[#DEDBD1] bg-[#EEEBE5]/70 text-[12px] font-medium text-[#082738]/75">
                    <th className="px-5 py-3.5">Title &amp; Context</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5">Risk Level</th>
                    <th className="px-4 py-3.5">Assigned Counsel</th>
                    <th className="px-4 py-3.5">Created Date</th>
                    <th className="px-5 py-3.5 text-right">Review Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DEDBD1] text-[13px]">
                  {filteredTasks.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-14 text-center text-[#082738]/65">
                        <CheckCircle2 className="h-8 w-8 text-[#082738] mx-auto mb-2" />
                        <span className="font-editorial text-[18px] block text-[#082738]">No review tasks match filter</span>
                        <span className="text-[12px] block mt-1">Adjust search terms or status filters above.</span>
                      </td>
                    </tr>
                  ) : (
                    paginatedTasks.map((t) => {
                      const statusConf = STATUS_BADGES[t.status];
                      const StatusIcon = statusConf.icon;
                      const isSelected = selectedTask?.id === t.id;

                      return (
                        <tr
                          key={t.id}
                          onClick={() => openTaskDetail(t.id)}
                          className={`group cursor-pointer transition-colors ${
                            isSelected ? "bg-[#F4E5C3]/35" : "hover:bg-[#EEEBE5]/50"
                          }`}
                        >
                          <td className="px-5 py-4 max-w-md">
                            <div className="font-medium text-[#082738] line-clamp-1">
                              {t.title}
                            </div>
                            <div className="mt-0.5 text-[12px] text-[#082738]/65 line-clamp-1">
                              {t.description || t.originalAiResponse.slice(0, 100)}
                            </div>
                          </td>

                          <td className="px-4 py-4 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium border ${statusConf.badge}`}
                            >
                              <StatusIcon className="h-3 w-3" />
                              {statusConf.label}
                            </span>
                          </td>

                          <td className="px-4 py-4 whitespace-nowrap">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium border capitalize ${RISK_BADGES[t.riskLevel]}`}
                            >
                              {t.riskLevel}
                            </span>
                          </td>

                          <td className="px-4 py-4 whitespace-nowrap font-mono text-[12px] text-[#082738]/70">
                            {t.assignedToName ? (
                              <span className="text-[#082738] font-medium flex items-center gap-1.5">
                                <User className="h-3 w-3 text-[#082738]" />
                                {t.assignedToName}
                              </span>
                            ) : (
                              <span>Unassigned</span>
                            )}
                          </td>

                          <td className="px-4 py-4 whitespace-nowrap font-mono text-[12px] text-[#082738]/70">
                            {new Date(t.createdAt).toLocaleDateString()}
                          </td>

                          <td className="px-5 py-4 whitespace-nowrap text-right">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                openTaskDetail(t.id);
                              }}
                              className="coastal-pill-outline px-3.5 py-1.5 text-[12px] font-medium min-h-[38px] inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              Inspect &amp; Act
                              <ArrowRight className="h-3 w-3" />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {filteredTasks.length > 0 && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-3.5 border-t border-[#DEDBD1] bg-[#EEEBE5]/40">
                <div className="text-[12px] font-mono text-[#082738]/70">
                  Showing{" "}
                  <span className="font-semibold text-[#082738]">
                    {Math.min((safeCurrentPage - 1) * pageSize + 1, filteredTasks.length)}
                  </span>{" "}
                  to{" "}
                  <span className="font-semibold text-[#082738]">
                    {Math.min(safeCurrentPage * pageSize, filteredTasks.length)}
                  </span>{" "}
                  of <span className="font-semibold text-[#082738]">{filteredTasks.length}</span> entries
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
        ) : (
          /* VIEW MODE 2: SPLIT SCREEN */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 space-y-3 max-h-[780px] overflow-y-auto pr-1">
              {filteredTasks.length === 0 ? (
                <div className="coastal-card border-dashed p-10 text-center text-[#082738]/65">
                  <CheckCircle2 className="h-9 w-9 text-[#082738] mx-auto mb-3" />
                  <h3 className="font-editorial text-[20px] text-[#082738]">
                    No review tasks pending
                  </h3>
                  <p className="mt-1 text-[13px] max-w-xs mx-auto">
                    All automated AI responses adhere to citation rules or have already been signed off by legal review.
                  </p>
                </div>
              ) : (
                filteredTasks.map((t) => {
                  const isSelected = selectedTask?.id === t.id;
                  const statusConf = STATUS_BADGES[t.status];
                  const StatusIcon = statusConf.icon;

                  return (
                    <div
                      key={t.id}
                      onClick={() => {
                        setSelectedTaskId(t.id);
                        setDecisionAction(null);
                        setDecisionError(null);
                      }}
                      className={`cursor-pointer rounded-[12px] border p-4 transition-colors ${
                        isSelected
                          ? "bg-[#F4E5C3]/75 border-[#082738]"
                          : "bg-[#FDF8EC] border-[#DEDBD1] hover:bg-[#EEEBE5]/60"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-medium border ${statusConf.badge}`}
                            >
                              <StatusIcon className="h-2.5 w-2.5" />
                              {statusConf.label}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-medium border capitalize ${RISK_BADGES[t.riskLevel]}`}
                            >
                              {t.riskLevel}
                            </span>
                          </div>

                          <h3 className="mt-2.5 text-[14px] font-semibold text-[#082738] line-clamp-1">
                            {t.title}
                          </h3>

                          {t.description && (
                            <p className="mt-1 text-[12px] text-[#082738]/70 line-clamp-2 leading-relaxed">
                              {t.description}
                            </p>
                          )}
                        </div>

                        <ChevronRight className="h-4 w-4 shrink-0 text-[#082738]" />
                      </div>

                      <div className="mt-3 pt-2.5 border-t border-[#DEDBD1] flex items-center justify-between text-[11px] font-mono text-[#082738]/65">
                        <span>{new Date(t.createdAt).toLocaleDateString()}</span>
                        <span className={t.assignedTo ? "text-[#082738] font-medium" : ""}>
                          {t.assignedToName ? `Reviewer: ${t.assignedToName}` : "Unassigned"}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="lg:col-span-7">
              {selectedTask ? (
                <DetailInspector
                  task={selectedTask}
                  inspectorTab={inspectorTab}
                  setInspectorTab={setInspectorTab}
                  handleAssign={handleAssign}
                  decisionAction={decisionAction}
                  setDecisionAction={setDecisionAction}
                  decisionReason={decisionReason}
                  setDecisionReason={setDecisionReason}
                  proposedCorrection={proposedCorrection}
                  setProposedCorrection={setProposedCorrection}
                  decisionError={decisionError}
                  setDecisionError={setDecisionError}
                  isSubmittingDecision={isSubmittingDecision}
                  handleDecisionSubmit={handleDecisionSubmit}
                />
              ) : (
                <div className="coastal-card p-12 text-center text-[#082738]/65">
                  <FileText className="h-9 w-9 mx-auto mb-2 text-[#082738]/60" />
                  <p className="text-[13px] font-medium">Select a review task on the left to inspect evidence and submit determinations.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* MODAL DRAWER (When in Table View) */}
        {viewMode === "table" && isDetailDrawerOpen && selectedTask && typeof document !== "undefined" && createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-[#082738]/55"
            onClick={() => setIsDetailDrawerOpen(false)}
            role="dialog"
            aria-modal="true"
          >
            <div
              className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-[16px] border border-[#DEDBD1] bg-[#FDF8EC] p-4 sm:p-6 space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setIsDetailDrawerOpen(false)}
                  className="coastal-pill-outline px-4 py-2 text-[12px] font-medium min-h-[40px] inline-flex items-center gap-1.5 cursor-pointer"
                  aria-label="Close details inspector"
                  title="Close (or press Esc)"
                >
                  <span>Close</span>
                  <X className="h-4 w-4" />
                </button>
              </div>

              <DetailInspector
                task={selectedTask}
                inspectorTab={inspectorTab}
                setInspectorTab={setInspectorTab}
                handleAssign={handleAssign}
                decisionAction={decisionAction}
                setDecisionAction={setDecisionAction}
                decisionReason={decisionReason}
                setDecisionReason={setDecisionReason}
                proposedCorrection={proposedCorrection}
                setProposedCorrection={setProposedCorrection}
                decisionError={decisionError}
                setDecisionError={setDecisionError}
                isSubmittingDecision={isSubmittingDecision}
                handleDecisionSubmit={async (e) => {
                  await handleDecisionSubmit(e);
                  setIsDetailDrawerOpen(false);
                }}
              />
            </div>
          </div>,
          document.body
        )}
      </div>
    </AppShell>
  );
}

interface DetailInspectorProps {
  task: ReviewTask;
  inspectorTab: "content" | "diff" | "audit";
  setInspectorTab: (t: "content" | "diff" | "audit") => void;
  handleAssign: (taskId: string, currentAssignedTo: string | null) => Promise<void>;
  decisionAction: ReviewDecisionAction | null;
  setDecisionAction: (a: ReviewDecisionAction | null) => void;
  decisionReason: string;
  setDecisionReason: (r: string) => void;
  proposedCorrection: string;
  setProposedCorrection: (c: string) => void;
  decisionError: string | null;
  setDecisionError: (e: string | null) => void;
  isSubmittingDecision: boolean;
  handleDecisionSubmit: (e: React.FormEvent) => Promise<void>;
}

function DetailInspector({
  task,
  inspectorTab,
  setInspectorTab,
  handleAssign,
  decisionAction,
  setDecisionAction,
  decisionReason,
  setDecisionReason,
  proposedCorrection,
  setProposedCorrection,
  decisionError,
  setDecisionError,
  isSubmittingDecision,
  handleDecisionSubmit,
}: DetailInspectorProps) {
  return (
    <div className="coastal-card overflow-hidden p-0">
      {/* Task Header & Claim Button */}
      <div className="p-5 sm:p-6 border-b border-[#DEDBD1] bg-[#F4E5C3]/55">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium border ${STATUS_BADGES[task.status].badge}`}
              >
                {STATUS_BADGES[task.status].label}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium border capitalize ${RISK_BADGES[task.riskLevel]}`}
              >
                {task.riskLevel} Risk
              </span>
              <span className="font-mono text-[12px] text-[#082738]/75">
                Trigger: <strong className="text-[#082738]">{task.triggerType}</strong>
              </span>
            </div>

            <h2 className="mt-3 font-editorial text-[22px] sm:text-[24px] leading-[1.2] text-[#082738]">
              {task.title}
            </h2>

            <p className="mt-1 font-mono text-[12px] text-[#082738]/65">
              Created {new Date(task.createdAt).toLocaleString()} by{" "}
              {task.createdByName || "System Engine"}
            </p>
          </div>

          <div className="shrink-0">
            {task.assignedTo ? (
              <div className="sm:text-right">
                <span className="text-[11px] font-mono text-[#082738]/65 block">
                  Assigned Reviewer:
                </span>
                <span className="text-[12px] font-semibold text-[#082738] font-mono block">
                  {task.assignedToName || task.assignedToEmail}
                </span>
                {task.status !== "APPROVED" && task.status !== "REJECTED" && (
                  <button
                    type="button"
                    onClick={() => handleAssign(task.id, task.assignedTo || null)}
                    className="mt-1 text-[11px] font-mono font-medium text-[#082738] underline cursor-pointer"
                  >
                    Release Task
                  </button>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => handleAssign(task.id, null)}
                className="coastal-pill-btn px-4 py-2 text-[12px] font-medium min-h-[44px] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <UserCheck className="h-3.5 w-3.5" />
                Claim Task
              </button>
            )}
          </div>
        </div>

        {/* Inspector Tabs Navigation */}
        <div className="flex flex-wrap items-center gap-2 mt-5 text-[12px] font-medium">
          <button
            type="button"
            onClick={() => setInspectorTab("content")}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-full border flex items-center gap-1.5 transition-colors cursor-pointer ${
              inspectorTab === "content"
                ? "on-navy border-[#082738] bg-[#082738] text-[#FDF8EC]"
                : "border-[#DEDBD1] bg-[#FDF8EC] text-[#082738] hover:bg-[#EEEBE5]"
            }`}
          >
            <FileCode2 className="h-3.5 w-3.5" />
            Content &amp; Warnings
          </button>

          <button
            type="button"
            onClick={() => setInspectorTab("diff")}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-full border flex items-center gap-1.5 transition-colors cursor-pointer ${
              inspectorTab === "diff"
                ? "on-navy border-[#082738] bg-[#082738] text-[#FDF8EC]"
                : "border-[#DEDBD1] bg-[#FDF8EC] text-[#082738] hover:bg-[#EEEBE5]"
            }`}
          >
            <GitCompare className="h-3.5 w-3.5" />
            Side-by-Side Diff {task.correctedContent && <span className="h-2 w-2 rounded-full bg-[#C7E3DE]" />}
          </button>

          <button
            type="button"
            onClick={() => setInspectorTab("audit")}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-full border flex items-center gap-1.5 transition-colors cursor-pointer ${
              inspectorTab === "audit"
                ? "on-navy border-[#082738] bg-[#082738] text-[#FDF8EC]"
                : "border-[#DEDBD1] bg-[#FDF8EC] text-[#082738] hover:bg-[#EEEBE5]"
            }`}
          >
            <History className="h-3.5 w-3.5" />
            Decision Audit ({task.decisionHistory?.length || 0})
          </button>
        </div>
      </div>

      {/* Tab Body */}
      <div className="p-5 sm:p-6 space-y-6 bg-[#FDF8EC]">
        {inspectorTab === "content" && (
          <div className="space-y-5">
            {task.warningsSnapshot && task.warningsSnapshot.length > 0 && (
              <div className="rounded-[12px] border border-[#082738]/25 bg-[#F4E5C3] p-4 space-y-2">
                <div className="flex items-center gap-2 text-[#082738] text-[12px] font-semibold">
                  <AlertOctagon className="h-4 w-4" />
                  Triggered statutory citations &amp; risk warnings
                </div>
                <ul className="list-disc pl-5 space-y-1.5 text-[13px] text-[#082738]/85 leading-relaxed">
                  {task.warningsSnapshot.map((w, i) => (
                    <li key={i}>{w}</li>
                  ))}
                </ul>
              </div>
            )}

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="text-[12px] font-semibold text-[#082738]">
                  Preserved original AI output
                </span>
                <span className="font-mono text-[11px] text-[#082738] border border-[#DEDBD1] bg-[#EEEBE5] rounded-full px-2.5 py-0.5">
                  SHA-256 Verified Snapshot
                </span>
              </div>
              <div className="rounded-[12px] border border-[#DEDBD1] bg-[#EEEBE5]/60 p-4 max-h-[260px] overflow-y-auto text-[12px] font-mono text-[#082738] whitespace-pre-wrap leading-relaxed">
                {task.originalAiResponse}
              </div>
            </div>
          </div>
        )}

        {inspectorTab === "diff" && (
          <div className="space-y-4">
            {task.correctedContent ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[12px] font-semibold text-[#082738]">
                      - Original Output
                    </span>
                    <span className="text-[11px] font-mono text-[#082738]/65">Flagged</span>
                  </div>
                  <div className="rounded-[12px] border border-[#DEDBD1] bg-[#F4E5C3]/55 p-4 text-[12px] font-mono text-[#082738] whitespace-pre-wrap max-h-[300px] overflow-y-auto leading-relaxed">
                    {task.originalAiResponse}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[12px] font-semibold text-[#082738]">
                      + Corrected Counsel Provision
                    </span>
                    <span className="text-[11px] font-mono text-[#082738]/65">Amended</span>
                  </div>
                  <div className="rounded-[12px] border border-[#DEDBD1] bg-[#C7E3DE]/60 p-4 text-[12px] font-mono text-[#082738] whitespace-pre-wrap max-h-[300px] overflow-y-auto leading-relaxed">
                    {task.correctedContent}
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-8 text-center border border-dashed border-[#DEDBD1] rounded-[12px] bg-[#EEEBE5]/40">
                <GitCompare className="h-7 w-7 mx-auto text-[#082738]/60 mb-2" />
                <p className="text-[13px] text-[#082738]/70">
                  No corrective language has been proposed yet. Submit a determination with <strong>&ldquo;Correct&rdquo;</strong> to generate a side-by-side diff.
                </p>
              </div>
            )}
          </div>
        )}

        {inspectorTab === "audit" && (
          <div className="space-y-3">
            {task.decisionHistory && task.decisionHistory.length > 0 ? (
              <div className="space-y-3">
                {task.decisionHistory.map((d) => (
                  <div
                    key={d.id}
                    className="rounded-[12px] border border-[#DEDBD1] bg-[#EEEBE5]/50 p-4 text-[13px] space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[#082738]/70 font-mono text-[11px]">
                      <span className="font-semibold text-[#082738]">
                        {d.reviewerName || d.reviewerEmail || "Reviewer"} &middot;{" "}
                        <span className="uppercase">{d.action}</span>
                      </span>
                      <span>{new Date(d.createdAt).toLocaleString()}</span>
                    </div>
                    <p className="text-[#082738]/85 leading-relaxed">
                      {d.reason}
                    </p>
                    {d.proposedCorrections && (
                      <div className="mt-2 text-[#082738] font-mono text-[12px] bg-[#C4E0EB]/60 p-3 rounded-[8px] border border-[#DEDBD1]">
                        <strong>Proposed Substitution:</strong> {d.proposedCorrections}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center border border-dashed border-[#DEDBD1] rounded-[12px] bg-[#EEEBE5]/40">
                <History className="h-7 w-7 mx-auto text-[#082738]/60 mb-2" />
                <p className="text-[13px] text-[#082738]/70">No prior review decisions recorded for this task.</p>
              </div>
            )}
          </div>
        )}

        {/* Decision Action Form */}
        {task.status !== "APPROVED" && task.status !== "REJECTED" ? (
          <div className="pt-5 border-t border-[#DEDBD1] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[13px] text-[#082738] font-semibold flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-[#082738]" />
                Submit review determination
              </span>
              <span className="font-mono text-[11px] text-[#082738]/65">
                Audited &amp; Non-Repudiable
              </span>
            </div>

            {decisionAction === null ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setDecisionAction("APPROVE")}
                  className="flex min-h-[56px] flex-col items-center justify-center gap-1.5 p-3.5 rounded-[12px] border border-[#DEDBD1] bg-[#C7E3DE] text-[#082738] hover:bg-[#082738] hover:text-[#FDF8EC] transition-colors cursor-pointer"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span className="text-[12px] font-semibold">Approve</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDecisionAction("REQUEST_CORRECTION")}
                  className="flex min-h-[56px] flex-col items-center justify-center gap-1.5 p-3.5 rounded-[12px] border border-[#DEDBD1] bg-[#C4E0EB] text-[#082738] hover:bg-[#F4E5C3] transition-colors cursor-pointer"
                >
                  <AlertTriangle className="h-4 w-4" />
                  <span className="text-[12px] font-semibold">Correct</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDecisionAction("REJECT")}
                  className="flex min-h-[56px] flex-col items-center justify-center gap-1.5 p-3.5 rounded-[12px] border border-[#DEDBD1] bg-[#F4E5C3] text-[#082738] hover:bg-[#082738] hover:text-[#FDF8EC] transition-colors cursor-pointer"
                >
                  <XCircle className="h-4 w-4" />
                  <span className="text-[12px] font-semibold">Reject</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleDecisionSubmit} className="space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-[#DEDBD1]">
                  <span className="font-mono text-[12px] font-semibold text-[#082738]">
                    Executing Action: {decisionAction}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setDecisionAction(null);
                      setDecisionError(null);
                    }}
                    className="text-[12px] font-medium text-[#082738]/70 hover:text-[#082738] hover:underline cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>

                {decisionError && (
                  <div className="p-3 rounded-[10px] border border-[#082738]/25 bg-[#F4E5C3] text-[#082738] text-[12px] font-medium">
                    {decisionError}
                  </div>
                )}

                <div>
                  <label className="block text-[12px] font-medium text-[#082738] mb-1.5">
                    Substantive Legal Justification / Reason *
                  </label>
                  <textarea
                    rows={3}
                    value={decisionReason}
                    onChange={(e) => setDecisionReason(e.target.value)}
                    placeholder="Detail statutory grounds, precedent, or verification evidence for this review determination..."
                    className="coastal-input w-full rounded-[12px] p-3 text-[13px]"
                    required
                  />
                </div>

                {decisionAction === "REQUEST_CORRECTION" && (
                  <div>
                    <label className="block text-[12px] font-medium text-[#082738] mb-1.5">
                      Mandatory Corrected Statutory Language
                    </label>
                    <textarea
                      rows={3}
                      value={proposedCorrection}
                      onChange={(e) => setProposedCorrection(e.target.value)}
                      placeholder="Input the amended or corrected language to substitute for the flagged AI response..."
                      className="coastal-input w-full rounded-[12px] p-3 text-[13px]"
                      required
                    />
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <p className="text-[11px] text-[#082738]/65 max-w-sm">
                    * Approvals record reviewer audit determination and enforce statutory traceability.
                  </p>

                  <button
                    type="submit"
                    disabled={isSubmittingDecision}
                    className="coastal-pill-btn px-6 py-2.5 text-[13px] font-medium min-h-[44px] disabled:opacity-40 cursor-pointer"
                  >
                    {isSubmittingDecision ? "Submitting Audit..." : "Confirm Decision"}
                  </button>
                </div>
              </form>
            )}
          </div>
        ) : (
          <div className="rounded-[12px] border border-[#DEDBD1] bg-[#C7E3DE] p-4 flex flex-wrap items-center justify-between gap-2 text-[12px] font-medium text-[#082738]">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#082738]" />
              Task finalized with terminal decision: {task.status}
            </span>
            <span className="text-[#082738]/75 font-mono">
              Completed {task.completedAt ? new Date(task.completedAt).toLocaleDateString() : ""}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
