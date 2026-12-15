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
  BookOpen,
  Pin,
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
  | "/settings/account"
  | "/docs";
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

const DOCS_ITEM: NavItem = {
  label: "Product & Technical Docs",
  icon: BookOpen,
  to: "/docs",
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

function CoastalRailMark() {
  return (
    <svg width="24" height="24" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect x="4" y="8" width="10" height="20" rx="2" fill="#FDF8EC" />
      <rect x="16" y="4" width="12" height="24" rx="2" fill="#BDE1F5" />
      <rect x="7" y="13" width="4" height="3" rx="0.5" fill="#082738" />
      <rect x="20" y="10" width="4" height="3" rx="0.5" fill="#082738" />
      <rect x="20" y="16" width="4" height="3" rx="0.5" fill="#082738" />
    </svg>
  );
}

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
      className={`group relative grid min-w-0 items-center rounded-full transition-colors duration-150 ${compact ? "min-h-[42px] grid-cols-[38px_minmax(0,1fr)]" : "min-h-[44px] grid-cols-[42px_minmax(0,1fr)]"
        } ${isActive
          ? "on-navy bg-[#082738] text-[#FDF8EC]"
          : "text-[#082738] hover:bg-[#C4E0EB]"
        }`}
    >
      <span className={`grid shrink-0 place-items-center ${compact ? "h-[38px] w-[38px]" : "h-[42px] w-[42px]"}`}>
        <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
      </span>
      <span
        className={`min-w-0 truncate pr-3 text-sm font-medium transition-opacity duration-150 ${expanded ? "opacity-100" : "pointer-events-none opacity-0"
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
        className={`group relative grid min-h-[44px] w-full min-w-0 grid-cols-[42px_minmax(0,1fr)] items-center rounded-full transition-colors duration-150 cursor-pointer ${highlightParent
          ? "bg-[#C7E3DE] text-[#082738]"
          : isOpen && expanded
            ? "bg-[#EEEBE5] text-[#082738]"
            : "text-[#082738] hover:bg-[#C4E0EB]"
          }`}
      >
        <span className="grid h-[42px] w-[42px] shrink-0 place-items-center">
          <GroupIcon className="h-[18px] w-[18px]" strokeWidth={1.75} />
        </span>
        <span
          className={`flex min-w-0 items-center justify-between gap-2 pr-3 text-sm font-medium transition-opacity duration-150 ${expanded ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
        >
          <span className="truncate">{group.title}</span>
          <ChevronDown
            className={`h-4 w-4 shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180" : "rotate-0"
              }`}
            strokeWidth={1.75}
          />
        </span>
      </button>

      {expanded && isOpen && (
        <div className="mt-1 flex flex-col gap-1 rounded-[20px] border border-[#DEDBD1] bg-[#EEEBE5]/60 p-1.5">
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

const SIDEBAR_PIN_KEY = "clausegraph-sidebar-pinned";

export function Sidebar() {
  const [pinned, setPinned] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});
  const asideRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(SIDEBAR_PIN_KEY) === "true") {
        setPinned(true);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const isOpen = pinned || expanded;

  function togglePin() {
    setPinned((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_PIN_KEY, String(next));
      } catch {
        // ignore storage errors
      }
      if (!next) {
        setExpanded(false);
      }
      return next;
    });
  }

  function toggleSection(title: string) {
    if (!isOpen) {
      setExpanded(true);
      setOpenSections((prev) => ({ ...prev, [title]: true }));
    } else {
      setOpenSections((prev) => ({ ...prev, [title]: !prev[title] }));
    }
  }

  function onBlur(e: FocusEvent<HTMLElement>) {
    if (pinned) return;
    const next = e.relatedTarget;
    if (next instanceof Node && asideRef.current?.contains(next)) return;
    setExpanded(false);
  }

  return (
    <div
      className={`relative hidden shrink-0 transition-[width] duration-200 ease-out md:block ${
        pinned ? "w-[256px]" : "w-[68px]"
      }`}
    >
      <aside
        ref={asideRef}
        onMouseEnter={() => {
          if (!pinned) setExpanded(true);
        }}
        onMouseLeave={() => {
          if (!pinned) setExpanded(false);
        }}
        onFocus={() => {
          if (!pinned) setExpanded(true);
        }}
        onBlur={onBlur}
        className={`fixed inset-y-0 left-0 z-30 flex flex-col border-r border-[#DEDBD1] bg-[#FDF8EC] px-3 py-4 transition-[width] duration-200 ease-out ${
          isOpen ? "w-[256px]" : "w-[68px]"
        }`}
      >
        <div className="mb-5 flex h-11 min-w-0 items-center justify-between gap-2">
          <Link
            to="/dashboard"
            aria-label="ClauseGraph home"
            className="grid min-w-0 flex-1 grid-cols-[42px_minmax(0,1fr)] items-center text-[#082738]"
          >
            <span className="grid h-[42px] w-[42px] shrink-0 place-items-center rounded-full bg-[#082738]">
              <CoastalRailMark />
            </span>
            <span
              className={`font-editorial min-w-0 truncate pl-2.5 text-xl transition-opacity duration-150 ${
                isOpen ? "opacity-100" : "pointer-events-none opacity-0"
              }`}
            >
              ClauseGraph
            </span>
          </Link>

          {isOpen && (
            <button
              type="button"
              onClick={togglePin}
              aria-pressed={pinned}
              aria-label={pinned ? "Unpin sidebar" : "Pin sidebar"}
              title={pinned ? "Unpin sidebar" : "Pin sidebar"}
              className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border transition-colors cursor-pointer ${
                pinned
                  ? "border-[#082738]/25 bg-[#C7E3DE] text-[#082738]"
                  : "border-[#DEDBD1] bg-[#EEEBE5]/70 text-[#082738] hover:bg-[#C4E0EB]"
              }`}
            >
              <Pin className={`h-4 w-4 ${pinned ? "rotate-0" : "rotate-45"}`} strokeWidth={1.85} />
            </button>
          )}
        </div>

        <nav className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto no-scrollbar py-1">
          <RailLink item={DASHBOARD_ITEM} expanded={isOpen} />

          {NAV_GROUPS.map((group) => (
            <CollapsibleNavSection
              key={group.title}
              group={group}
              expanded={isOpen}
              isOpen={Boolean(openSections[group.title])}
              onToggle={() => toggleSection(group.title)}
            />
          ))}

          <div className="mt-2 border-t border-[#DEDBD1] pt-2">
            <RailLink item={ACTION_PLANS_ITEM} expanded={isOpen} />
            <RailLink item={DOCS_ITEM} expanded={isOpen} />
          </div>
        </nav>

        <div className="mt-auto shrink-0 border-t border-[#DEDBD1] pt-2">
          <CollapsibleNavSection
            group={SETTINGS_GROUP}
            expanded={isOpen}
            isOpen={Boolean(openSections[SETTINGS_GROUP.title])}
            onToggle={() => toggleSection(SETTINGS_GROUP.title)}
          />

          <button
            type="button"
            onClick={togglePin}
            aria-pressed={pinned}
            aria-label={pinned ? "Pinned Open" : "Pin Sidebar"}
            title={pinned ? "Unpin sidebar" : "Pin sidebar"}
            className={`mt-2 grid min-h-[44px] w-full min-w-0 grid-cols-[42px_minmax(0,1fr)] items-center rounded-full border text-sm font-medium transition-colors duration-150 cursor-pointer ${
              pinned
                ? "border-[#082738]/25 bg-[#C7E3DE] text-[#082738] hover:bg-[#C7E3DE]/85"
                : "border-[#DEDBD1] bg-[#FDF8EC] text-[#082738] hover:bg-[#C4E0EB]/60"
            }`}
          >
            <span className="grid h-[42px] w-[42px] shrink-0 place-items-center">
              <Pin className={`h-[17px] w-[17px] ${pinned ? "rotate-0" : "rotate-45"}`} strokeWidth={1.85} />
            </span>
            <span
              className={`min-w-0 truncate pr-3 text-left transition-opacity duration-150 ${
                isOpen ? "opacity-100" : "pointer-events-none opacity-0"
              }`}
            >
              {pinned ? "Pinned Open" : "Pin Sidebar"}
            </span>
          </button>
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
    <div
      className="fixed inset-0 z-50 flex md:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Navigation menu"
    >
      <div className="fixed inset-0 bg-[#082738]/40" onClick={onClose} />
      <aside className="relative z-10 flex h-full w-[min(300px,85vw)] flex-col border-r border-[#DEDBD1] bg-[#FDF8EC] px-4 py-4">
        <div className="mb-4 flex items-center justify-between border-b border-[#DEDBD1] pb-3">
          <Link to="/dashboard" onClick={onClose} className="flex items-center gap-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-[#082738]">
              <CoastalRailMark />
            </span>
            <span className="font-editorial text-xl text-[#082738]">ClauseGraph</span>
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="grid h-12 w-12 place-items-center rounded-full bg-[#EEEBE5] text-[#082738] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto py-1">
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

          <div className="mt-2 border-t border-[#DEDBD1] pt-2">
            <RailLink item={ACTION_PLANS_ITEM} expanded onNavigate={onClose} />
            <RailLink item={DOCS_ITEM} expanded onNavigate={onClose} />
          </div>
        </nav>

        <div className="mt-auto shrink-0 border-t border-[#DEDBD1] pt-2">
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
