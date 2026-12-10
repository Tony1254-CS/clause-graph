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

export function GraphMedallion({ contracts, regulations, impacts, pulsing, hideHeader }: Props) {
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
    <div className="relative flex flex-col items-center gap-6">
      {!hideHeader && (
        <div className="max-w-xl text-center">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--brass)]">
            Blast Radius
          </p>
          <h1 className="mt-3 font-display text-[clamp(42px,7vw,76px)] leading-[0.98] tracking-tight text-foreground">
            Portfolio Topology
          </h1>
          <p className="mx-auto mt-4 max-w-lg text-[15px] leading-relaxed text-muted-foreground">
            {contracts.length} contracts · {regulations.length} regulations ·{" "}
            {edges.length} citations.{" "}
            {impacts && impacts.size > 0
              ? `${impacts.size} contracts in blast radius.`
              : pulsing
                ? "Simulating downstream exposure…"
                : "Paste a regulation to simulate downstream exposure."}
          </p>
        </div>
      )}

      <div className="relative flex w-full justify-center">
        <div
          className="relative rounded-full border-2 border-[#111111] bg-[#FFFFFF] p-3 shadow-[4px_4px_0_#111111] w-full max-w-[464px] aspect-square"
        >
          <div className="relative h-full w-full rounded-full border-2 border-[#111111] bg-[#FBF6E6] p-2.5">
            <div className="relative h-full w-full overflow-hidden rounded-full border-2 border-[#111111] bg-[#FFFFFF]">
              <svg
                viewBox={`0 0 ${SIZE} ${SIZE}`}
                className="absolute inset-0 h-full w-full select-none"
                aria-label="Contract-regulation topology"
              >
                <circle cx={CENTER} cy={CENTER} r={outerRadius} fill="none" stroke="#111111" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.25" />
                <circle cx={CENTER} cy={CENTER} r={innerRadius} fill="none" stroke="#111111" strokeWidth="1.5" opacity="0.3" />
                <circle cx={CENTER} cy={CENTER} r={52} fill="#FFF08A" stroke="#111111" strokeWidth="2" />

                {/* Edges */}
                <g>
                  {edges.map((e) => {
                    const isConnected = hover ? connectedEdgeKeys.has(e.key) : true;
                    const stroke = e.impacted ? "#D9391E" : "#111111";
                    const strokeWidth = hover && isConnected ? (e.impacted ? "3" : "2.2") : e.impacted ? "2" : "1";
                    const opacity = hover
                      ? isConnected
                        ? 1
                        : 0.12
                      : e.impacted
                        ? 0.95
                        : 0.35;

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
                        ? "#D9391E"
                        : sev === "medium"
                          ? "#FFD1E3"
                          : "#FFF08A"
                      : "#8FE3B8";
                    const stroke = "#111111";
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
                            stroke="#111111"
                            strokeWidth="2"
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
                          strokeWidth="2"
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
                            stroke="#0B7A4B"
                            strokeWidth="2"
                            className="pointer-events-none"
                          />
                        )}

                        <polygon
                          points={points}
                          fill="#FFF08A"
                          stroke="#111111"
                          strokeWidth="2"
                          className="pointer-events-none"
                        />
                      </g>
                    );
                  })}
                </g>

                <circle cx={CENTER} cy={CENTER} r={6} fill="#0B7A4B" stroke="#111111" strokeWidth="2" />
              </svg>
            </div>
          </div>

          {/* Crisp Flat Tooltip outside overflow-hidden */}
          {hover && (
            <div
              className="pointer-events-none absolute z-50 hidden sm:block min-w-[260px] max-w-[320px] rounded-[20px] border-2 border-[#111111] bg-[#FFFFFF] p-4 shadow-[4px_4px_0_#111111]"
              style={{
                left: `${(hover.x / SIZE) * 100}%`,
                top: `${(hover.y / SIZE) * 100}%`,
                transform: `translate(${
                  hover.x > CENTER + 40 ? "calc(-100% - 14px)" : hover.x < CENTER - 40 ? "14px" : "-50%"
                }, ${
                  hover.y < 90 ? "18px" : "calc(-100% - 16px)"
                })`,
              }}
            >
              <div className="flex items-center justify-between gap-2 border-b-2 border-[#111111] pb-2 mb-2.5">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider">
                  {hover.kind === "contract" ? (
                    impacts?.has(hover.id) ? (
                      <span className="flex items-center gap-1 text-[#D9391E]">
                        <ShieldAlert className="h-3.5 w-3.5" /> In Blast Radius
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-[#0B7A4B]">
                        <CheckCircle className="h-3.5 w-3.5" /> Compliant Instrument
                      </span>
                    )
                  ) : (
                    <span className="flex items-center gap-1 text-[#0B7A4B]">
                      <Scale className="h-3.5 w-3.5" /> Regulatory Framework
                    </span>
                  )}
                </span>
                <span className="rounded-full border border-[#111111] bg-[#FBF6E6] px-2 py-0.5 font-mono text-[9px] font-bold text-[#111111] uppercase">
                  {hover.kind}
                </span>
              </div>

              <p className="font-display text-base uppercase tracking-wide leading-snug text-[#111111]">
                {hover.label}
              </p>

              {hover.kind === "contract" && hover.contract && (
                <div className="mt-3 space-y-1.5 border-t border-[#111111]/20 pt-2.5 text-xs font-mono">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#4A4A4A]">Counterparty</span>
                    <strong className="text-[#111111] font-bold truncate">{hover.contract.counterparty}</strong>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#4A4A4A]">Valuation</span>
                    <strong className="text-[#0B7A4B] font-bold">
                      ${((hover.contract.value || 0) / 1_000_000).toFixed(2)}M
                    </strong>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#4A4A4A]">Linked Citations</span>
                    <span className="text-[#111111] font-bold">
                      {(hover.contract.clauses || []).flatMap((c) => c.linked_regs).length} links
                    </span>
                  </div>
                </div>
              )}

              {hover.kind === "regulation" && hover.regulation && (
                <div className="mt-3 space-y-1.5 border-t border-[#111111]/20 pt-2.5 text-xs font-mono">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#4A4A4A]">Jurisdiction</span>
                    <strong className="text-[#111111] font-bold">{hover.regulation.jurisdiction || "Global"}</strong>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#4A4A4A]">Rules</span>
                    <span className="text-[#0B7A4B] font-bold">
                      {hover.regulation.obligations?.length || 0} Mandated
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#4A4A4A]">Agreements</span>
                    <span className="text-[#111111] font-bold">
                      {edges.filter((e) => e.to.id === hover.id).length} Linked
                    </span>
                  </div>
                </div>
              )}

              <div className="mt-3 flex items-center justify-between border-t border-[#111111]/20 pt-2 text-[10px] font-mono font-bold text-[#0B7A4B]">
                <span>Click node to inspect</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#111111]">
        <span className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full border-2 border-[#111111] bg-[#8FE3B8]" />
          contract
        </span>
        <span className="flex items-center gap-2">
          <svg width="12" height="12" viewBox="0 0 12 12">
            <polygon points="6,1 1,11 11,11" fill="#FFF08A" stroke="#111111" strokeWidth="1.8" />
          </svg>
          regulation
        </span>
        <span className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full border-2 border-[#111111] bg-[#D9391E]" />
          in blast radius
        </span>
      </div>
    </div>
  );
}
