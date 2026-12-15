import type { DocsLiveSnapshot } from "@/lib/docs-data";

export function DocsFlowDiagram({
  steps,
  ariaLabel,
}: {
  steps: string[];
  ariaLabel: string;
}) {
  const rowHeight = 64;
  const gap = 32;
  const totalHeight = steps.length * rowHeight + (steps.length - 1) * gap + 16;

  return (
    <div className="docs-flow">
      <svg
        viewBox={`0 0 640 ${totalHeight}`}
        role="img"
        aria-label={ariaLabel}
      >
        {steps.map((step, idx) => {
          const y = 8 + idx * (rowHeight + gap);
          const isLast = idx === steps.length - 1;
          return (
            <g key={step}>
              <rect
                x={40}
                y={y}
                width={560}
                height={rowHeight}
                rx={12}
                fill="var(--docs-surface)"
                stroke="var(--docs-line)"
              />
              <text
                x={320}
                y={y + 38}
                textAnchor="middle"
                fill="var(--docs-ink)"
                fontSize={17}
              >
                {step}
              </text>
              {!isLast && (
                <path
                  d={`M320 ${y + rowHeight + 2}v${gap - 10}m-5-6 5 6 5-6`}
                  fill="none"
                  stroke="var(--docs-accent)"
                  strokeWidth={2}
                />
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function DocsLiveMetricsBlock({
  snapshot,
  isFetching,
}: {
  snapshot: DocsLiveSnapshot;
  isFetching?: boolean;
}) {
  const fmt = (val: number | null) => (val === null ? "—" : String(val));

  const cards = [
    {
      value: fmt(snapshot.metrics.workspaceMembers),
      label: "Workspace members",
      source: "Publisher workspace · profiles",
    },
    {
      value: fmt(snapshot.metrics.contractRecords),
      label: "Contract records",
      source: "Publisher workspace · contracts",
    },
    {
      value: fmt(snapshot.metrics.simulationEvents),
      label: "Simulation events",
      source: "Publisher workspace · simulation_runs",
    },
    {
      value: fmt(snapshot.metrics.openHumanReviews),
      label: "Open human reviews",
      source: "Publisher workspace · review_tasks",
    },
    {
      value: fmt(snapshot.metrics.queuedJobs),
      label: "Queued jobs",
      source: "Publisher workspace · background_jobs",
    },
    {
      value: fmt(snapshot.metrics.completedJobs),
      label: "Completed jobs",
      source: "Publisher workspace · background_jobs",
    },
    {
      value: fmt(snapshot.metrics.failedJobs),
      label: "Failed jobs",
      source: "Publisher workspace · background_jobs",
    },
  ];

  const maxCount = Math.max(
    1,
    ...snapshot.dailySimulations.map((d) => d.count),
  );

  return (
    <>
      <div className="docs-metrics">
        {cards.map((card) => (
          <article key={card.label}>
            <strong>{card.value}</strong>
            <h3>{card.label}</h3>
            <small>{card.source}</small>
          </article>
        ))}
      </div>

      <p className="docs-note">
        {snapshot.available
          ? `Sampled ${snapshot.sampledAt}. Includes any seeded or demo records.`
          : `Sampled ${snapshot.sampledAt}. Snapshot source unavailable in current environment.`}
        {isFetching ? " Refreshing…" : ""}
      </p>

      <div className="docs-activity">
        <h3>Simulation events · last seven days (UTC)</h3>
        {snapshot.dailySimulations.length > 0 ? (
          <svg
            viewBox="0 0 640 185"
            role="img"
            aria-label={snapshot.dailySimulations
              .map((d) => `${d.date}: ${d.count} simulations`)
              .join(", ")}
          >
            {snapshot.dailySimulations.map((bucket, idx) => {
              const x = 15 + idx * 90;
              const barH = bucket.count === 0 ? 1 : (bucket.count / maxCount) * 105;
              const y = 130 - barH;
              return (
                <g key={bucket.date}>
                  <rect
                    x={x}
                    y={y}
                    width={46}
                    height={barH}
                    rx={4}
                    fill="var(--docs-accent)"
                  />
                  <text
                    x={x + 23}
                    y={y - 10}
                    textAnchor="middle"
                    fill="var(--docs-ink)"
                    fontSize={14}
                  >
                    {bucket.count}
                  </text>
                  <text
                    x={x + 23}
                    y={156}
                    textAnchor="middle"
                    fill="var(--docs-muted)"
                    fontSize={13}
                  >
                    {bucket.label}
                  </text>
                </g>
              );
            })}
          </svg>
        ) : (
          <p className="docs-note">A missing source produces no chart.</p>
        )}
        <p className="docs-note">
          Source: publisher-workspace simulation_runs.created_at. A zero is an observed count; a
          missing source produces no chart.
        </p>
      </div>

      <div className="docs-table-wrap">
        <table>
          <thead>
            <tr>
              <th>System component</th>
              <th>State</th>
              <th>Evidence</th>
            </tr>
          </thead>
          <tbody>
            {snapshot.components.map((comp) => (
              <tr key={comp.name}>
                <td>{comp.name}</td>
                <td>{comp.state}</td>
                <td>{comp.evidence}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
