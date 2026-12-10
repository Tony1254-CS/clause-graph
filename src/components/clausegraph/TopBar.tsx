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
import { profileQuery, contractsQuery } from "@/data/queries";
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

  const effectivePlan = BILLING_ENABLED
    ? (usage?.plan ?? profile?.org?.plan)
    : "pro";
  const contractCount = contracts?.length ?? 0;
  const orgName = profile?.org?.name ?? "Workspace";

  const [menuOpen, setMenuOpen] = useState(false);
  const [shockModalOpen, setShockModalOpen] = useState(false);
  const [redlineModalOpen, setRedlineModalOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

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
      toast.info("Generating Board Compliance Dossier...");
      generateExecutiveComplianceDossier({ orgName, contractCount });
    }

    window.addEventListener("clausegraph:open_shock_modal", handleOpenShock);
    window.addEventListener("clausegraph:open_redline_modal", handleOpenRedline);
    window.addEventListener("clausegraph:export_dossier", handleExportDossier);

    return () => {
      window.removeEventListener("clausegraph:open_shock_modal", handleOpenShock);
      window.removeEventListener("clausegraph:open_redline_modal", handleOpenRedline);
      window.removeEventListener("clausegraph:export_dossier", handleExportDossier);
    };
  }, [orgName, contractCount]);

  async function handleSignOut() {
    setMenuOpen(false);
    await queryClient.cancelQueries();
    queryClient.clear();
    await signOut();
    navigate({ to: "/auth", replace: true });
  }

  const { isInspectModeActive, toggleInspectMode } = useCopilot();

  const initial =
    (profile?.full_name?.trim().charAt(0) || profile?.email?.trim().charAt(0) || "?").toUpperCase();

  return (
    <>
      <header className="sticky top-0 z-20 flex min-h-[64px] items-center justify-between gap-2 border-b-2 border-[#111111] bg-white px-3 py-2.5 sm:px-6 lg:px-10">
        {/* Left: Mobile Menu + Brand/Org */}
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          {onOpenMobileNav && (
            <button
              type="button"
              onClick={onOpenMobileNav}
              aria-label="Open navigation menu"
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-[#111111] bg-[#FBF6E6] text-[#111111] md:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
          )}

          <Link
            to="/dashboard"
            className="truncate font-display text-[20px] uppercase tracking-wide text-[#111111] sm:text-[22px]"
          >
            ClauseGraph
          </Link>

          <span className="hidden h-5 w-[2px] bg-[#111111]/20 sm:block" />

          <span className="hidden max-w-[20ch] truncate text-[12px] font-bold uppercase tracking-[0.06em] text-[#4A4A4A] md:inline">
            {orgName}
          </span>

          {effectivePlan && (
            <Link
              to="/settings/billing"
              className="hidden rounded-full border-2 border-[#111111] bg-[#8FE3B8] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.06em] text-[#111111] lg:inline-flex"
            >
              {effectivePlan}
            </Link>
          )}
        </div>

        {/* Right: Actions */}
        <div className="flex shrink-0 items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-full border-2 border-[#111111] bg-[#FBF6E6] px-3 py-1.5 text-[12px] font-bold text-[#111111] xl:inline-flex tabular-nums">
            <span className="h-2 w-2 rounded-full bg-[#0B7A4B]" />
            {contractCount} monitored
          </span>

          <button
            type="button"
            onClick={() => setShockModalOpen(true)}
            title="Simulate Live Statutory Shock"
            className="hidden sm:inline-flex min-h-[44px] items-center gap-1.5 rounded-full border-2 border-[#111111] bg-[#FFF08A] px-3.5 py-2 text-[12.5px] font-bold text-[#111111] transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-[3px_3px_0_#111111] cursor-pointer"
          >
            <Zap className="h-4 w-4" strokeWidth={2.2} />
            <span>Live Shock</span>
          </button>

          <button
            type="button"
            onClick={() => {
              toast.info("Generating Board Compliance Dossier...");
              generateExecutiveComplianceDossier({ orgName, contractCount });
            }}
            title="Export Board Compliance Dossier (PDF)"
            className="hidden lg:inline-flex min-h-[44px] items-center gap-1.5 rounded-full border-2 border-[#111111] bg-white px-3.5 py-2 text-[12.5px] font-bold text-[#111111] transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-[3px_3px_0_#111111] cursor-pointer"
          >
            <FileText className="h-4 w-4" strokeWidth={2} />
            <span>Dossier PDF</span>
          </button>

          <button
            type="button"
            onClick={toggleInspectMode}
            title={isInspectModeActive ? "Exit Inspect Mode (Esc)" : "Inspect & Ask AI Lens"}
            aria-pressed={isInspectModeActive}
            className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-[#111111] transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer ${
              isInspectModeActive
                ? "bg-[#0B7A4B] text-white shadow-[3px_3px_0_#111111]"
                : "bg-white text-[#111111] hover:bg-[#FFD1E3]"
            }`}
          >
            <Crosshair className="h-4 w-4" strokeWidth={2.2} />
          </button>

          <NotificationBell />

          <Link
            to="/simulate"
            className="hidden md:inline-flex min-h-[44px] items-center gap-1.5 rounded-full border-2 border-[#111111] bg-[#0B7A4B] px-4 py-2 text-[13px] font-bold text-white transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-[3px_3px_0_#111111]"
          >
            <Zap className="h-4 w-4" strokeWidth={2.2} />
            <span>Simulate</span>
          </Link>

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-label="Account menu"
              className="flex min-h-[44px] items-center gap-1.5 rounded-full border-2 border-[#111111] bg-[#FBF6E6] pl-1.5 pr-2.5 text-[#111111] transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer"
            >
              <span className="grid h-8 w-8 place-items-center rounded-full border-2 border-[#111111] bg-[#7EC8F5] text-[12px] font-bold">
                {initial}
              </span>
              <ChevronDown className="h-4 w-4" strokeWidth={2} />
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 top-[calc(100%+8px)] z-50 w-64 rounded-[20px] border-2 border-[#111111] bg-white p-2.5 shadow-[4px_4px_0_#111111]"
              >
                <div className="rounded-[14px] border-2 border-[#111111] bg-[#FBF6E6] px-3 py-2.5">
                  <div className="flex items-center gap-2">
                    <UserIcon className="h-4 w-4 shrink-0 text-[#0B7A4B]" strokeWidth={2.2} />
                    <span className="truncate text-[13.5px] font-bold text-[#111111]">
                      {profile?.full_name || profile?.email || "Workspace Member"}
                    </span>
                  </div>
                  {profile?.email && (
                    <p className="mt-0.5 truncate pl-6 text-[12px] text-[#4A4A4A]">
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
                  className="mt-2 flex min-h-[42px] w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-[13px] font-bold text-[#111111] hover:bg-[#FFF08A] sm:hidden cursor-pointer"
                >
                  <Zap className="h-4 w-4" />
                  <span>Live Shock Simulator</span>
                </button>

                <button
                  type="button"
                  onClick={handleSignOut}
                  role="menuitem"
                  className="mt-2 flex min-h-[42px] w-full items-center justify-between rounded-xl border-2 border-transparent px-3 py-2 text-left text-[13px] font-bold text-[#D9391E] hover:border-[#111111] hover:bg-[#FFD1E3] hover:text-[#111111] cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <LogOut className="h-4 w-4" strokeWidth={2.2} />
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
