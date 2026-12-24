import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getOrgUsage } from "@/lib/billing.functions";
import { BILLING_ENABLED } from "@/lib/plans";
import {
  Zap,
  ChevronDown,
  LogOut,
  User as UserIcon,
  Crosshair,
  FileText,
  Menu,
} from "lucide-react";
import {
  profileQuery,
  contractsQuery,
  regulationsQuery,
  simulationRunsQuery,
} from "@/data/queries";
import { signOut } from "@/lib/auth-client";
import { useCopilot } from "./CopilotContext";
import { NotificationBell } from "./NotificationBell";
import { LiveShockSimulatorModal } from "./LiveShockSimulatorModal";
import { RedlineDiffModal } from "./RedlineDiffModal";
import { generateExecutiveComplianceDossier } from "@/lib/pdf-dossier";
import { toast } from "sonner";

export function TopBar({ onOpenMobileNav }: { onOpenMobileNav?: () => void }) {
  const { data: profile } = useQuery(profileQuery);
  const { data: contracts } = useQuery(contractsQuery);
  const getUsage = useServerFn(getOrgUsage);
  const { data: usage } = useQuery({
    queryKey: ["org-usage"],
    queryFn: () => getUsage(),
    staleTime: 30_000,
  });

  const effectivePlan = BILLING_ENABLED ? (usage?.plan ?? profile?.org?.plan) : "pro";
  const contractCount = contracts?.length ?? 0;
  const orgName = profile?.org?.name ?? "Workspace";

  const [menuOpen, setMenuOpen] = useState(false);
  const [shockModalOpen, setShockModalOpen] = useState(false);
  const [redlineModalOpen, setRedlineModalOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  async function exportDossier() {
    toast.info("Preparing the risk report...");
    try {
      const [allContracts, laws, runs] = await Promise.all([
        queryClient.fetchQuery(contractsQuery),
        queryClient.fetchQuery(regulationsQuery),
        queryClient.fetchQuery(simulationRunsQuery),
      ]);
      const byId = new Map(allContracts.map((c) => [c.id, c]));
      const latest = runs.find((r) => r.run_type !== "supply_chain");
      generateExecutiveComplianceDossier({
        orgName,
        contractCount: allContracts.length,
        totalValuation: allContracts.reduce((sum, c) => sum + (Number(c.value) || 0), 0),
        frameworkCount: laws.length,
        checkedOn: latest?.created_at,
        findings: (latest?.result.impacts ?? []).flatMap((i) => {
          const c = byId.get(i.contract_id);
          return c
            ? [
                {
                  contractName: c.name,
                  counterparty: c.counterparty,
                  value: Number(c.value) || 0,
                  severity: i.severity,
                  clause: i.clauses?.map((x) => x.text).join(" / "),
                  suggestedWording: i.suggested_amendment,
                },
              ]
            : [];
        }),
      });
    } catch {
      toast.error("The report could not be created. Please try again.");
    }
  }

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!menuRef.current) return;
      if (!menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  useEffect(() => {
    function handleOpenShock() {
      setShockModalOpen(true);
    }
    function handleOpenRedline() {
      setRedlineModalOpen(true);
    }
    function handleExportDossier() {
      void exportDossier();
    }

    window.addEventListener("clausegraph:open_shock_modal", handleOpenShock);
    window.addEventListener("clausegraph:open_redline_modal", handleOpenRedline);
    window.addEventListener("clausegraph:export_dossier", handleExportDossier);

    return () => {
      window.removeEventListener("clausegraph:open_shock_modal", handleOpenShock);
      window.removeEventListener("clausegraph:open_redline_modal", handleOpenRedline);
      window.removeEventListener("clausegraph:export_dossier", handleExportDossier);
    };
  }, [orgName, contractCount, contracts]);

  async function handleSignOut() {
    setMenuOpen(false);
    await queryClient.cancelQueries();
    queryClient.clear();
    await signOut();
    navigate({ to: "/auth", replace: true });
  }

  const { isInspectModeActive, toggleInspectMode } = useCopilot();

  const initial = (
    profile?.full_name?.trim().charAt(0) ||
    profile?.email?.trim().charAt(0) ||
    "?"
  ).toUpperCase();

  return (
    <>
      <header className="sticky top-0 z-20 flex min-h-[72px] items-center justify-between gap-2 bg-[#BDE1F5] px-4 py-3 sm:px-6 lg:px-10">
        {/* Left: Mobile Menu + Brand/Org */}
        <div className="flex min-w-0 items-center gap-3">
          {onOpenMobileNav && (
            <button
              type="button"
              onClick={onOpenMobileNav}
              aria-label="Open navigation menu"
              className="on-navy grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#082738] text-[#FDF8EC] md:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
          )}

          <Link
            to="/dashboard"
            className="font-editorial truncate text-xl text-[#082738] sm:text-2xl"
          >
            ClauseGraph
          </Link>

          <span className="hidden h-5 w-px bg-[#082738]/20 sm:block" />

          <span className="hidden max-w-[20ch] truncate text-sm font-medium text-[#082738]/75 md:inline">
            {orgName}
          </span>

          {effectivePlan && (
            <Link
              to="/settings/billing"
              className="hidden rounded-full bg-[#FDF8EC] px-3 py-1 text-xs font-medium capitalize text-[#082738] lg:inline-flex"
            >
              {effectivePlan}
            </Link>
          )}
        </div>

        {/* Right: Actions */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setShockModalOpen(true)}
            title="Simulate Live Statutory Shock"
            className="hidden sm:inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#FDF8EC] px-4 py-2 text-sm font-medium text-[#082738] transition-opacity hover:opacity-85 cursor-pointer"
          >
            <Zap className="h-4 w-4" strokeWidth={1.75} />
            <span>Live shock</span>
          </button>

          <button
            type="button"
            onClick={() => {
              void exportDossier();
            }}
            title="Download the risk report (PDF)"
            className="hidden lg:inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#FDF8EC] px-4 py-2 text-sm font-medium text-[#082738] transition-opacity hover:opacity-85 cursor-pointer"
          >
            <FileText className="h-4 w-4" strokeWidth={1.75} />
            <span>Dossier</span>
          </button>

          <button
            type="button"
            onClick={toggleInspectMode}
            title={isInspectModeActive ? "Exit Inspect Mode (Esc)" : "Inspect & Ask AI Lens"}
            aria-label={isInspectModeActive ? "Exit Inspect Mode" : "Inspect & Ask AI Lens"}
            aria-pressed={isInspectModeActive}
            className={`grid h-12 w-12 shrink-0 place-items-center rounded-full transition-opacity hover:opacity-85 cursor-pointer ${
              isInspectModeActive
                ? "on-navy bg-[#082738] text-[#FDF8EC]"
                : "bg-[#FDF8EC] text-[#082738]"
            }`}
          >
            <Crosshair className="h-5 w-5" strokeWidth={1.75} />
          </button>

          <NotificationBell />

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-label="Account menu"
              className="flex min-h-[48px] items-center gap-1.5 rounded-full bg-[#FDF8EC] pl-1.5 pr-3 text-[#082738] transition-opacity hover:opacity-85 cursor-pointer"
            >
              <span className="on-navy grid h-9 w-9 place-items-center rounded-full bg-[#082738] text-xs font-medium text-[#FDF8EC]">
                {initial}
              </span>
              <ChevronDown className="h-4 w-4" strokeWidth={1.75} />
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 top-[calc(100%+8px)] z-50 w-64 rounded-[24px] border border-[#DEDBD1] bg-[#FDF8EC] p-2.5"
              >
                <div className="rounded-2xl bg-[#EEEBE5] px-3.5 py-2.5">
                  <div className="flex items-center gap-2">
                    <UserIcon className="h-4 w-4 shrink-0 text-[#082738]" strokeWidth={1.75} />
                    <span className="truncate text-sm font-medium text-[#082738]">
                      {profile?.full_name || profile?.email || "Workspace Member"}
                    </span>
                  </div>
                  {profile?.email && (
                    <p className="mt-0.5 truncate pl-6 text-xs text-[#082738]/70">
                      {profile.email}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    setShockModalOpen(true);
                  }}
                  role="menuitem"
                  className="mt-2 flex min-h-[44px] w-full items-center gap-2 rounded-2xl px-3 py-2 text-left text-sm font-medium text-[#082738] hover:bg-[#C4E0EB] sm:hidden cursor-pointer"
                >
                  <Zap className="h-4 w-4" />
                  <span>Live shock simulator</span>
                </button>

                <button
                  type="button"
                  onClick={handleSignOut}
                  role="menuitem"
                  className="mt-1 flex min-h-[44px] w-full items-center justify-between rounded-2xl px-3 py-2 text-left text-sm font-medium text-[#082738] hover:bg-[#F4E5C3] cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <LogOut className="h-4 w-4" strokeWidth={1.75} />
                    <span>Sign out</span>
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <LiveShockSimulatorModal open={shockModalOpen} onOpenChange={setShockModalOpen} />
      <RedlineDiffModal open={redlineModalOpen} onOpenChange={setRedlineModalOpen} />
    </>
  );
}
