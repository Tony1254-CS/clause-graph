import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { AlertTriangle, Clock } from "lucide-react";
import { getOrgUsage } from "@/lib/billing.functions";
import { BILLING_ENABLED } from "@/lib/plans";

type OrgStatus = {
  plan_status?: string;
  plan_renews_at?: string | null;
  cancel_at_period_end?: boolean;
  deletion_scheduled_at?: string | null;
  on_trial?: boolean;
  trial_days_left?: number | null;
};

function fmtDate(iso: string | null | undefined) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return "";
  }
}

export function PlanStatusBanner() {
  if (!BILLING_ENABLED) return <DeletionBanner />;
  return <BillingStatusBanner />;
}

function DeletionBanner() {
  const getUsage = useServerFn(getOrgUsage);
  const q = useQuery({
    queryKey: ["org-usage"],
    queryFn: () => getUsage(),
    staleTime: 30_000,
  });
  const scheduledDelete = (q.data as OrgStatus | undefined)?.deletion_scheduled_at;
  if (!scheduledDelete) return null;
  return (
    <Banner tone="risk" icon={<AlertTriangle className="h-4 w-4" />}>
      Your workspace is scheduled for deletion on{" "}
      <span className="font-mono font-bold">{fmtDate(scheduledDelete)}</span>.{" "}
      <Link to="/settings/account" className="font-bold underline underline-offset-2">
        Cancel deletion
      </Link>
      .
    </Banner>
  );
}

function BillingStatusBanner() {
  const getUsage = useServerFn(getOrgUsage);
  const q = useQuery({
    queryKey: ["org-usage"],
    queryFn: () => getUsage(),
    staleTime: 30_000,
  });
  const data = q.data as OrgStatus | undefined;
  if (!data) return null;

  const status = (data.plan_status ?? "active").toLowerCase();
  const isPastDue = status === "past_due";
  const isPaused = status === "paused";
  const scheduledDelete = data.deletion_scheduled_at;

  if (scheduledDelete) {
    return (
      <Banner tone="risk" icon={<AlertTriangle className="h-4 w-4" />}>
        Your workspace is scheduled for deletion on{" "}
        <span className="font-mono font-bold">{fmtDate(scheduledDelete)}</span>.{" "}
        <Link to="/settings/account" className="font-bold underline underline-offset-2">
          Cancel deletion
        </Link>
        .
      </Banner>
    );
  }

  if (isPastDue) {
    return (
      <Banner tone="risk" icon={<AlertTriangle className="h-4 w-4" />}>
        We couldn&apos;t process your last payment. Update your card in the subscription portal.{" "}
        <Link to="/settings/billing" className="font-bold underline underline-offset-2">
          Manage subscription
        </Link>
        .
      </Banner>
    );
  }

  if (isPaused) {
    return (
      <Banner tone="warn" icon={<Clock className="h-4 w-4" />}>
        Your subscription is paused. Resume it from the subscription portal to keep uploading contracts.{" "}
        <Link to="/settings/billing" className="font-bold underline underline-offset-2">
          Manage subscription
        </Link>
        .
      </Banner>
    );
  }

  return null;
}

function Banner({
  tone,
  icon,
  children,
}: {
  tone: "risk" | "warn";
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  const cls = tone === "risk" ? "bg-[#FFD1E3] text-[#111111]" : "bg-[#FFF08A] text-[#111111]";
  return (
    <div
      role="status"
      className={`flex w-full items-center justify-center gap-2 border-b-2 border-[#111111] px-4 py-2.5 text-center text-[13px] font-medium ${cls}`}
    >
      <span className="shrink-0">{icon}</span>
      <span>{children}</span>
    </div>
  );
}
