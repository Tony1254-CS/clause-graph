import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowUpRight, ShieldAlert, CheckCircle, Scale, FileText } from "lucide-react";
import type { Contract, Regulation } from "@/data/types";
import type { Severity } from "@/lib/simulate-types";

type Props = {
  contracts: Contract[];
  regulations: Regulation[];
  impacts?: Map<string, Severity>;
  pulsing?: boolean;
  hideHeader?: boolean;
  sizeClassName?: string;
};

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);
  return reduced;
}

type Node = {
  id: string;
  label: string;
  kind: "contract" | "regulation";
  x: number;
  y: number;
  contract?: Contract;
  regulation?: Regulation;
};

const SIZE = 440;
const CENTER = SIZE / 2;

const SEV_COLOR: Record<Severity, string> = {
  low: "#e1524b",
  medium: "#e1524b",
  high: "#e1524b",
};

export function GraphMedallion({
  contracts,
  regulations,
  impacts,
  pulsing,
  hideHeader,
  sizeClassName = "max-w-[464px]",
}: Props) {
  const navigate = useNavigate();
  const [hover, setHover] = useState<Node | null>(null);
  const reducedMotion = useReducedMotion();

  const nodeTransition = reducedMotion
    ? undefined
    : { transition: "r 400ms cubic-bezier(0.19, 1, 0.22, 1), fill 400ms ease-out, stroke 300ms ease-out, opacity 400ms ease-out" };
  const edgeTransition = reducedMotion
    ? undefined
    : { transition: "stroke 300ms ease-out, opacity 300ms ease-out, stroke-width 300ms ease-out" };

  const innerRadius = 118;
  const outerRadius = 180;

  // Max value to scale node radii dynamically
  const maxContractVal = useMemo(() => {
    return Math.max(...contracts.map((c) => Number(c.value) || 0), 1_000_000);
  }, [contracts]);

  const contractNodes: Node[] = contracts.map((c, i) => {
    const angle = (i / contracts.length) * Math.PI * 2 - Math.PI / 2;
    return {
      id: c.id,
      label: c.name,
      kind: "contract",
      x: CENTER + Math.cos(angle) * innerRadius,
      y: CENTER + Math.sin(angle) * innerRadius,
      contract: c,
    };
  });

  const regNodes: Node[] = regulations.map((r, i) => {
    const angle = (i / regulations.length) * Math.PI * 2 - Math.PI / 2;
    return {
      id: r.id,
      label: r.title,
      kind: "regulation",
      x: CENTER + Math.cos(angle) * outerRadius,
      y: CENTER + Math.sin(angle) * outerRadius,
      regulation: r,
    };
  });

  const nodeById = new Map<string, Node>();
  [...contractNodes, ...regNodes].forEach((n) => nodeById.set(n.id, n));

  const edges: Array<{ from: Node; to: Node; key: string; impacted: boolean }> = [];
  contracts.forEach((c) => {
    const from = nodeById.get(c.id);
    if (!from) return;
    const impacted = impacts?.has(c.id) ?? false;
    const seen = new Set<string>();
    c.clauses.forEach((cl) => {
      cl.linked_regs.forEach((rid) => {
        if (seen.has(rid)) return;
        seen.add(rid);
        const to = nodeById.get(rid);
        if (to) edges.push({ from, to, key: `${c.id}-${rid}`, impacted });
      });
    });
  });

  // Smart Focus Highlighting: When a node is hovered, find all connected edges and counterpart nodes
  const { connectedNodeIds, connectedEdgeKeys } = useMemo(() => {
    if (!hover) return { connectedNodeIds: new Set<string>(), connectedEdgeKeys: new Set<string>() };

    const nodeIds = new Set<string>([hover.id]);
    const edgeKeys = new Set<string>();

    edges.forEach((e) => {
      if (e.from.id === hover.id) {
        nodeIds.add(e.to.id);
        edgeKeys.add(e.key);
      } else if (e.to.id === hover.id) {
        nodeIds.add(e.from.id);
        edgeKeys.add(e.key);
      }
    });

    return { connectedNodeIds: nodeIds, connectedEdgeKeys: edgeKeys };
  }, [hover, edges]);

  // Handle node navigation
  const handleNodeClick = (node: Node) => {
    if (node.kind === "contract") {
      navigate({ to: "/contracts/$contractId", params: { contractId: node.id } });
    } else {
      navigate({ to: "/regulations/$regId", params: { regId: node.id } });
    }
  };

  return (
    <div className="relative flex w-full flex-col items-center gap-6">
      {!hideHeader && (
        <div className="max-w-xl text-center">
          <p className="mx-auto max-w-lg text-base leading-6 text-[#082738]/75">
            {contracts.length} contracts · {regulations.length} regulations ·{" "}
            {edges.length} citations
            {impacts && impacts.size > 0
              ? `. ${impacts.size} contracts in blast radius.`
              : pulsing
                ? ". Simulating downstream exposure..."
                : "."}
          </p>
        </div>
      )}

      <div className="relative flex w-full justify-center">
        <div className={`relative aspect-square w-full ${sizeClassName} rounded-full border border-[#DEDBD1] bg-[#C4E0EB] p-3`}>
          <div className="relative h-full w-full rounded-full border border-[#DEDBD1] bg-[#FDF8EC] p-2.5">
            <div className="relative h-full w-full overflow-hidden rounded-full border border-[#DEDBD1] bg-[#FDF8EC]">
              <svg
                viewBox={`0 0 ${SIZE} ${SIZE}`}
                className="absolute inset-0 h-full w-full select-none"
                aria-label="Contract-regulation topology"
              >
                <circle cx={CENTER} cy={CENTER} r={outerRadius} fill="none" stroke="#082738" strokeWidth="1" strokeDasharray="4 4" opacity="0.22" />
                <circle cx={CENTER} cy={CENTER} r={innerRadius} fill="none" stroke="#082738" strokeWidth="1" opacity="0.28" />
                <circle cx={CENTER} cy={CENTER} r={52} fill="#BDE1F5" stroke="#DEDBD1" strokeWidth="1" />

                {/* Edges */}
                <g>
                  {edges.map((e) => {
                    const isConnected = hover ? connectedEdgeKeys.has(e.key) : true;
                    const stroke = "#082738";
                    const strokeWidth = hover && isConnected ? (e.impacted ? "2.5" : "2") : e.impacted ? "1.8" : "1";
                    const opacity = hover
                      ? isConnected
                        ? 0.95
                        : 0.1
                      : e.impacted
                        ? 0.85
                        : 0.28;

                    return (
                      <line
                        key={e.key}
                        x1={e.from.x}
                        y1={e.from.y}
                        x2={e.to.x}
                        y2={e.to.y}
                        stroke={stroke}
                        strokeWidth={strokeWidth}
                        opacity={opacity}
                        style={edgeTransition}
                      />
                    );
                  })}
                </g>

                {/* Contract Nodes (Inner Ring) */}
                <g>
                  {contractNodes.map((n, idx) => {
                    const sev = impacts?.get(n.id);
                    const isHover = hover?.id === n.id;
                    const isConnected = hover ? connectedNodeIds.has(n.id) : true;
                    const isBlast = Boolean(sev);

                    const valRatio = (Number(n.contract?.value) || 0) / maxContractVal;
                    const baseRadius = 5 + valRatio * 4;
                    const r = isHover ? baseRadius + 3 : baseRadius;

                    const fill = isBlast
                      ? sev === "high"
                        ? "#082738"
                        : sev === "medium"
                          ? "#F4E5C3"
                          : "#BDE1F5"
                      : "#C7E3DE";
                    const stroke = "#082738";
                    const opacity = hover && !isConnected ? 0.25 : 1;
                    const delay = sev && !reducedMotion ? `${idx * 40}ms` : "0ms";
                    const cascadeStyle = nodeTransition
                      ? { ...nodeTransition, transitionDelay: delay }
                      : undefined;

                    return (
                      <g
                        key={n.id}
                        className="cursor-pointer transition-opacity duration-200"
                        opacity={opacity}
                        onMouseEnter={() => setHover(n)}
                        onMouseLeave={() => setHover(null)}
                        onClick={() => handleNodeClick(n)}
                      >
                        <circle cx={n.x} cy={n.y} r={16} fill="transparent" />

                        {(isHover || (hover && isConnected && n.id !== hover.id)) && (
                          <circle
                            cx={n.x}
                            cy={n.y}
                            r={r + 4}
                            fill="none"
                            stroke="#082738"
                            strokeWidth="1.5"
                            strokeDasharray="3 2"
                            className="pointer-events-none"
                          />
                        )}

                        <circle
                          cx={n.x}
                          cy={n.y}
                          r={r}
                          fill={fill}
                          stroke={stroke}
                          strokeWidth="1.5"
                          className="pointer-events-none"
                          style={cascadeStyle}
                        />
                      </g>
                    );
                  })}
                </g>

                {/* Regulation Nodes (Outer Ring - Triangles) */}
                <g>
                  {regNodes.map((n) => {
                    const isHover = hover?.id === n.id;
                    const isConnected = hover ? connectedNodeIds.has(n.id) : true;
                    const size = isHover ? 9 : 7;
                    const points = `${n.x},${n.y - size} ${n.x - size * 0.87},${n.y + size * 0.5} ${n.x + size * 0.87},${n.y + size * 0.5}`;
                    const opacity = hover && !isConnected ? 0.25 : 1;

                    return (
                      <g
                        key={n.id}
                        className="cursor-pointer transition-opacity duration-200"
                        opacity={opacity}
                        onMouseEnter={() => setHover(n)}
                        onMouseLeave={() => setHover(null)}
                        onClick={() => handleNodeClick(n)}
                      >
                        <circle cx={n.x} cy={n.y} r={16} fill="transparent" />

                        {(isHover || (hover && isConnected && n.id !== hover.id)) && (
                          <circle
                            cx={n.x}
                            cy={n.y}
                            r={13}
                            fill="none"
                            stroke="#082738"
                            strokeWidth="1.5"
                            className="pointer-events-none"
                          />
                        )}

                        <polygon
                          points={points}
                          fill="#F4E5C3"
                          stroke="#082738"
                          strokeWidth="1.5"
                          className="pointer-events-none"
                        />
                      </g>
                    );
                  })}
                </g>

                <circle cx={CENTER} cy={CENTER} r={6} fill="#082738" />
              </svg>
            </div>
          </div>

          {/* Crisp Flat Tooltip outside overflow-hidden */}
          {hover && (() => {
            const isMiddleY = hover.y >= 140 && hover.y <= 300;
            const tx =
              hover.x > CENTER + 40
                ? "calc(-100% - 14px)"
                : hover.x < CENTER - 40
                  ? "14px"
                  : "-50%";
            const ty = isMiddleY
              ? "-50%"
              : hover.y < 140
                ? "16px"
                : "calc(-100% - 16px)";
            const topPct = isMiddleY ? "50%" : `${(hover.y / SIZE) * 100}%`;

            return (
              <div
                className="pointer-events-none absolute z-50 hidden sm:block min-w-[250px] max-w-[290px] rounded-[24px] border border-[#DEDBD1] bg-[#FDF8EC] p-4 shadow-sm"
                style={{
                  left: `${(hover.x / SIZE) * 100}%`,
                  top: topPct,
                  transform: `translate(${tx}, ${ty})`,
                }}
              >
              <div className="flex items-center justify-between gap-2 border-b border-[#DEDBD1] pb-2 mb-2.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#082738]">
                  {hover.kind === "contract" ? (
                    impacts?.has(hover.id) ? (
                      <span className="flex items-center gap-1 text-[#082738]">
                        <ShieldAlert className="h-3.5 w-3.5" /> In blast radius
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-[#082738]/80">
                        <CheckCircle className="h-3.5 w-3.5" /> Compliant instrument
                      </span>
                    )
                  ) : (
                    <span className="flex items-center gap-1 text-[#082738]">
                      <Scale className="h-3.5 w-3.5" /> Regulatory framework
                    </span>
                  )}
                </span>
                <span className="rounded-full bg-[#EEEBE5] px-2.5 py-0.5 text-[11px] font-medium capitalize text-[#082738]">
                  {hover.kind}
                </span>
              </div>

              <p className="font-editorial text-base leading-snug text-[#082738]">
                {hover.label}
              </p>

              {hover.kind === "contract" && hover.contract && (
                <div className="mt-3 space-y-1.5 border-t border-[#DEDBD1] pt-2.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#082738]/70">Counterparty</span>
                    <strong className="font-medium text-[#082738] truncate">{hover.contract.counterparty}</strong>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#082738]/70">Valuation</span>
                    <strong className="font-medium text-[#082738]">
                      ${((hover.contract.value || 0) / 1_000_000).toFixed(2)}M
                    </strong>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#082738]/70">Linked citations</span>
                    <span className="font-medium text-[#082738]">
                      {(hover.contract.clauses || []).flatMap((c) => c.linked_regs).length} links
                    </span>
                  </div>
                </div>
              )}

              {hover.kind === "regulation" && hover.regulation && (
                <div className="mt-3 space-y-1.5 border-t border-[#DEDBD1] pt-2.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#082738]/70">Jurisdiction</span>
                    <strong className="font-medium text-[#082738]">{hover.regulation.jurisdiction || "Global"}</strong>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#082738]/70">Rules</span>
                    <span className="font-medium text-[#082738]">
                      {hover.regulation.obligations?.length || 0} mandated
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#082738]/70">Agreements</span>
                    <span className="font-medium text-[#082738]">
                      {edges.filter((e) => e.to.id === hover.id).length} linked
                    </span>
                  </div>
                </div>
              )}

              <div className="mt-3 flex items-center justify-between border-t border-[#DEDBD1] pt-2 text-xs font-medium text-[#082738]">
                <span>Click node to inspect</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </div>
            </div>
            );
          })()}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-[#082738]">
        <span className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full border border-[#082738] bg-[#C7E3DE]" />
          Contract
        </span>
        <span className="flex items-center gap-2">
          <svg width="12" height="12" viewBox="0 0 12 12">
            <polygon points="6,1 1,11 11,11" fill="#F4E5C3" stroke="#082738" strokeWidth="1.4" />
          </svg>
          Regulation
        </span>
        <span className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-[#082738]" />
          In blast radius
        </span>
      </div>
    </div>
  );
}
