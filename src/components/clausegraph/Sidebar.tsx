import { useEffect, useRef, useState, type FocusEvent } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  FileText,
  Rss,
  Zap,
  ListChecks,
  ShieldCheck,
  Users,
  Wallet,
  UserCog,
  Radar,
  Settings,
  UserCheck,
  Activity,
  SlidersHorizontal,
  ChevronDown,
  Database,
  Eye,
  FlaskConical,
  Scale,
  Server,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

type NavItem = {
  label: string;
  icon: LucideIcon;
  to:
    | "/dashboard"
    | "/contracts"
    | "/feed"
    | "/simulate"
    | "/backtest"
    | "/actions"
    | "/predictive"
    | "/what-if"
    | "/review-queue"
    | "/jobs"
    | "/legal-sources"
    | "/settings/compliance-profile"
    | "/settings/team"
    | "/settings/billing"
    | "/settings/account";
  match?: string;
};

type NavGroup = {
  title: string;
  icon: LucideIcon;
  items: NavItem[];
};

const DASHBOARD_ITEM: NavItem = {
  label: "Overview",
  icon: LayoutDashboard,
  to: "/dashboard",
};

const NAV_GROUPS: NavGroup[] = [
  {
    title: "Monitor",
    icon: Eye,
    items: [
      { label: "Contracts", icon: FileText, to: "/contracts", match: "/contracts" },
      { label: "Regulatory Feed", icon: Rss, to: "/feed" },
    ],
  },
  {
    title: "Analyze",
    icon: FlaskConical,
    items: [
      { label: "Simulate & Cascades", icon: Zap, to: "/simulate" },
      { label: "Predictive Radar", icon: Radar, to: "/predictive", match: "/predictive" },
    ],
  },
  {
    title: "Validate & Govern",
    icon: Scale,
    items: [
      { label: "Review Queue", icon: UserCheck, to: "/review-queue", match: "/review-queue" },
      { label: "Backtest", icon: ShieldCheck, to: "/backtest" },
    ],
  },
  {
    title: "Trust & Operations",
    icon: Server,
    items: [
      { label: "Background Jobs", icon: Activity, to: "/jobs", match: "/jobs" },
      { label: "Sources & Backups", icon: Database, to: "/legal-sources", match: "/legal-sources" },
    ],
  },
];

const ACTION_PLANS_ITEM: NavItem = {
  label: "Action Plans",
  icon: ListChecks,
  to: "/actions",
};

const SETTINGS_GROUP: NavGroup = {
  title: "Settings",
  icon: Settings,
  items: [
    {
      label: "Compliance Scope",
      icon: SlidersHorizontal,
      to: "/settings/compliance-profile",
      match: "/settings/compliance-profile",
    },
    { label: "Team", icon: Users, to: "/settings/team", match: "/settings/team" },
    { label: "Billing", icon: Wallet, to: "/settings/billing", match: "/settings/billing" },
    { label: "Account", icon: UserCog, to: "/settings/account", match: "/settings/account" },
  ],
};

function isItemActive(pathname: string, item: NavItem): boolean {
  const cleanPath = pathname.replace(/\/+$/, "") || "/";
  const base = (item.match ?? item.to).replace(/\/+$/, "");
  if (
    item.to === "/feed" &&
    (cleanPath === "/feed" || cleanPath.startsWith("/feed/") || cleanPath.startsWith("/regulations"))
  ) {
    return true;
  }
  return cleanPath === base || cleanPath.startsWith(base + "/");
}

function RailLink({
  item,
  expanded,
  compact = false,
  onNavigate,
}: {
  item: NavItem;
  expanded: boolean;
  compact?: boolean;
  onNavigate?: () => void;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isActive = isItemActive(pathname, item);
  const Icon = item.icon;

  return (
    <Link
      to={item.to}
      onClick={onNavigate}
      aria-label={item.label}
      title={item.label}
      className={`group relative grid min-w-0 items-center rounded-full border-2 transition-all duration-150 ${
        compact ? "min-h-[40px] grid-cols-[36px_minmax(0,1fr)]" : "min-h-[44px] grid-cols-[40px_minmax(0,1fr)]"
      } ${
        isActive
          ? "border-[#111111] bg-[#0B7A4B] text-white shadow-[2px_2px_0_#111111]"
          : "border-transparent text-[#111111] hover:border-[#111111] hover:bg-[#FFF08A]"
      }`}
    >
      <span className={`grid shrink-0 place-items-center ${compact ? "h-9 w-9" : "h-10 w-10"}`}>
        <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
      </span>
      <span
        className={`min-w-0 truncate pr-3 text-[13.5px] font-semibold transition-opacity duration-150 ${
          expanded ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        {item.label}
      </span>
    </Link>
  );
}

function CollapsibleNavSection({
  group,
  expanded,
  isOpen,
  onToggle,
  onNavigate,
}: {
  group: NavGroup;
  expanded: boolean;
  isOpen: boolean;
  onToggle: () => void;
  onNavigate?: () => void;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isGroupActive = group.items.some((item) => isItemActive(pathname, item));
  const highlightParent = isGroupActive && (!expanded || !isOpen);
  const GroupIcon = group.icon;

  return (
    <div className="flex flex-col">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-label={group.title}
        title={group.title}
        className={`group relative grid min-h-[44px] w-full min-w-0 grid-cols-[40px_minmax(0,1fr)] items-center rounded-full border-2 transition-all duration-150 cursor-pointer ${
          highlightParent
            ? "border-[#111111] bg-[#8FE3B8] text-[#111111] shadow-[2px_2px_0_#111111]"
            : isOpen && expanded
              ? "border-[#111111] bg-[#FBF6E6] text-[#111111]"
              : "border-transparent text-[#111111] hover:border-[#111111] hover:bg-[#FFF08A]"
        }`}
      >
        <span className="grid h-10 w-10 shrink-0 place-items-center">
          <GroupIcon className="h-[18px] w-[18px]" strokeWidth={2} />
        </span>
        <span
          className={`flex min-w-0 items-center justify-between gap-2 pr-3 text-[13.5px] font-semibold transition-opacity duration-150 ${
            expanded ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        >
          <span className="truncate">{group.title}</span>
          <ChevronDown
            className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
              isOpen ? "rotate-180" : "rotate-0"
            }`}
            strokeWidth={2.2}
          />
        </span>
      </button>

      {expanded && isOpen && (
        <div className="mt-1.5 flex flex-col gap-1 rounded-[18px] border-2 border-[#111111] bg-[#FBF6E6] p-1.5">
          {group.items.map((item) => (
            <RailLink
              key={item.to}
              item={item}
              expanded={expanded}
              compact
              onNavigate={onNavigate}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function Sidebar() {
  const [expanded, setExpanded] = useState(false);
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});
  const asideRef = useRef<HTMLElement | null>(null);

  function toggleSection(title: string) {
    if (!expanded) {
      setExpanded(true);
      setOpenSections((prev) => ({ ...prev, [title]: true }));
    } else {
      setOpenSections((prev) => ({ ...prev, [title]: !prev[title] }));
    }
  }

  function onBlur(e: FocusEvent<HTMLElement>) {
    const next = e.relatedTarget;
    if (next instanceof Node && asideRef.current?.contains(next)) return;
    setExpanded(false);
  }

  return (
    <div className="relative hidden w-[68px] shrink-0 md:block">
      <aside
        ref={asideRef}
        onMouseEnter={() => setExpanded(true)}
        onMouseLeave={() => setExpanded(false)}
        onFocus={() => setExpanded(true)}
        onBlur={onBlur}
        className={`fixed inset-y-0 left-0 z-30 flex flex-col border-r-2 border-[#111111] bg-white px-3 py-4 transition-[width] duration-200 ease-out ${
          expanded ? "w-[256px] shadow-[4px_0_0_#111111]" : "w-[68px]"
        }`}
      >
        <Link
          to="/dashboard"
          aria-label="ClauseGraph home"
          className="mb-4 grid h-11 min-w-0 grid-cols-[40px_minmax(0,1fr)] items-center text-[#111111]"
        >
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-[#111111] bg-[#0B7A4B] text-white">
            <Scale className="h-4 w-4" strokeWidth={2.2} />
          </span>
          <span
            className={`min-w-0 truncate pl-2.5 font-display text-[20px] uppercase tracking-wide transition-opacity duration-150 ${
              expanded ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
          >
            ClauseGraph
          </span>
        </Link>

        <nav className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto no-scrollbar py-1">
          <RailLink item={DASHBOARD_ITEM} expanded={expanded} />

          {NAV_GROUPS.map((group) => (
            <CollapsibleNavSection
              key={group.title}
              group={group}
              expanded={expanded}
              isOpen={Boolean(openSections[group.title])}
              onToggle={() => toggleSection(group.title)}
            />
          ))}

          <div className="mt-1 border-t-2 border-[#111111]/15 pt-1.5">
            <RailLink item={ACTION_PLANS_ITEM} expanded={expanded} />
          </div>
        </nav>

        <div className="mt-auto shrink-0 border-t-2 border-[#111111] pt-2">
          <CollapsibleNavSection
            group={SETTINGS_GROUP}
            expanded={expanded}
            isOpen={Boolean(openSections[SETTINGS_GROUP.title])}
            onToggle={() => toggleSection(SETTINGS_GROUP.title)}
          />
        </div>
      </aside>
    </div>
  );
}

export function MobileSidebarDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  function toggleSection(title: string) {
    setOpenSections((prev) => ({ ...prev, [title]: !prev[title] }));
  }

  return (
    <div className="fixed inset-0 z-50 flex md:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
      <div className="fixed inset-0 bg-[#111111]/60" onClick={onClose} />
      <aside className="relative z-10 flex h-full w-[min(300px,85vw)] flex-col border-r-2 border-[#111111] bg-white px-4 py-4 shadow-[4px_0_0_#111111]">
        <div className="mb-4 flex items-center justify-between border-b-2 border-[#111111] pb-3">
          <Link to="/dashboard" onClick={onClose} className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-full border-2 border-[#111111] bg-[#0B7A4B] text-white">
              <Scale className="h-4 w-4" strokeWidth={2.2} />
            </span>
            <span className="font-display text-[20px] uppercase tracking-wide text-[#111111]">
              ClauseGraph
            </span>
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="grid h-11 w-11 place-items-center rounded-full border-2 border-[#111111] bg-[#FBF6E6] text-[#111111] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto py-1">
          <RailLink item={DASHBOARD_ITEM} expanded onNavigate={onClose} />

          {NAV_GROUPS.map((group) => (
            <CollapsibleNavSection
              key={group.title}
              group={group}
              expanded
              isOpen={Boolean(openSections[group.title])}
              onToggle={() => toggleSection(group.title)}
              onNavigate={onClose}
            />
          ))}

          <div className="mt-1 border-t-2 border-[#111111]/15 pt-1.5">
            <RailLink item={ACTION_PLANS_ITEM} expanded onNavigate={onClose} />
          </div>
        </nav>

        <div className="mt-auto shrink-0 border-t-2 border-[#111111] pt-2">
          <CollapsibleNavSection
            group={SETTINGS_GROUP}
            expanded
            isOpen={Boolean(openSections[SETTINGS_GROUP.title])}
            onToggle={() => toggleSection(SETTINGS_GROUP.title)}
            onNavigate={onClose}
          />
        </div>
      </aside>
    </div>
  );
}
