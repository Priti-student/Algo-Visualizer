import { motion } from 'framer-motion';
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  Clock,
  FolderKanban,
  Play,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  CATEGORY_CARDS,
  DASHBOARD_STATS,
  RECENT_PROJECTS,
} from '../../data/sampleData';
import { ClayBadge, ClayButton, ClayCard, ClayPanel } from '../ui';

const PREVIEW_BARS = [36, 68, 50, 88, 42, 76, 94, 58, 82, 46, 72, 60];

export function DashboardOverview({
  searchQuery = '',
  onOpenProject,
  onOpenWorkspace,
  onLaunchAlgorithm,
  health,
  status,
  projectsOnly = false,
}) {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredProjects = RECENT_PROJECTS.filter((proj) => {
    if (!normalizedQuery) return true;
    return (
      proj.name.toLowerCase().includes(normalizedQuery) ||
      proj.category.toLowerCase().includes(normalizedQuery) ||
      proj.complexity.toLowerCase().includes(normalizedQuery)
    );
  });

  return (
    <div className="flex flex-col gap-6">
      {!projectsOnly && (
        <>
          {/* Hero Welcome Banner */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <ClayCard elevated className="relative overflow-hidden p-6 sm:p-8">
              <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-clay-accent/15 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-24 left-12 h-60 w-60 rounded-full bg-clay-cyan/10 blur-3xl" />

              <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                <div className="max-w-2xl space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <ClayBadge tone="accent" dot>
                      Phase 2 · Dashboard &amp; Workspace
                    </ClayBadge>
                    <ClayBadge tone="cyan">Interactive Studio</ClayBadge>
                  </div>
                  <h1 className="text-2xl font-extrabold tracking-tight text-clay-text sm:text-4xl">
                    Design, Trace &amp; Visualize Algorithms
                  </h1>
                  <p className="text-sm leading-relaxed text-clay-muted sm:text-base">
                    Pick a data structure, configure custom inputs, step through
                    every comparison and swap in real time, and inspect clean
                    generated code across Python, JavaScript, C++, and Java.
                  </p>
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <ClayButton variant="accent" onClick={onOpenWorkspace}>
                      <Play className="h-4 w-4" />
                      Launch Workspace
                    </ClayButton>
                    <ClayButton
                      variant="ghost"
                      onClick={() => onLaunchAlgorithm('quick-sort')}
                    >
                      <Zap className="h-4 w-4 text-clay-amber" />
                      Try Quick Sort
                    </ClayButton>
                  </div>
                </div>

                <ClayPanel className="flex h-40 w-full shrink-0 items-end justify-between gap-2 p-5 lg:w-80">
                  {PREVIEW_BARS.map((height, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ height: 0 }}
                      animate={{ height: `${height}%` }}
                      transition={{
                        delay: idx * 0.035,
                        type: 'spring',
                        stiffness: 220,
                        damping: 20,
                      }}
                      className="w-full rounded-t-lg"
                      style={{
                        background:
                          idx === 6
                            ? 'linear-gradient(180deg, #a599ff, #6f5de8)'
                            : idx === 3 || idx === 8
                              ? 'linear-gradient(180deg, #67e8f9, #0284c7)'
                              : 'linear-gradient(180deg, #3c4663, #272e43)',
                        boxShadow:
                          idx === 6
                            ? '0 0 18px rgba(124,108,248,0.45), inset 1px 1px 2px rgba(255,255,255,0.35)'
                            : 'inset 1px 1px 2px rgba(255,255,255,0.12)',
                      }}
                    />
                  ))}
                </ClayPanel>
              </div>
            </ClayCard>
          </motion.div>

          {/* KPI Stats Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {DASHBOARD_STATS.map((stat, i) => (
              <motion.div
                key={stat.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.06 + i * 0.05 }}
              >
                <ClayCard interactive className="flex flex-col gap-3 p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium uppercase tracking-wider text-clay-subtle">
                      {stat.label}
                    </span>
                    <ClayBadge tone={stat.tone}>{stat.delta}</ClayBadge>
                  </div>
                  <p className="font-mono text-2xl font-bold tracking-tight text-clay-text sm:text-3xl">
                    {stat.value}
                  </p>
                </ClayCard>
              </motion.div>
            ))}
          </div>

          {/* Category Quick Launch */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {CATEGORY_CARDS.map((cat) => (
              <ClayCard
                key={cat.id}
                interactive
                className="flex flex-col justify-between gap-4 p-5 cursor-pointer"
                onClick={() => onLaunchAlgorithm(cat.algorithmId)}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="clay-inset flex h-10 w-10 items-center justify-center rounded-clay-sm">
                      {cat.id === 'sorting' ? (
                        <BarChart3 className="h-5 w-5 text-clay-accent" />
                      ) : cat.id === 'searching' ? (
                        <Sparkles className="h-5 w-5 text-clay-cyan" />
                      ) : (
                        <Activity className="h-5 w-5 text-clay-emerald" />
                      )}
                    </div>
                    <ClayBadge tone={cat.tone}>{cat.count}</ClayBadge>
                  </div>
                  <h3 className="text-base font-bold text-clay-text">
                    {cat.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-clay-muted">
                    {cat.description}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-clay-cyan">
                  <span>Open in Studio</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </div>
              </ClayCard>
            ))}
          </div>
        </>
      )}

      {/* Recent Projects Table / List */}
      <ClayCard elevated className="flex flex-col gap-5 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="clay-inset flex h-9 w-9 items-center justify-center rounded-clay-sm">
              <FolderKanban className="h-4 w-4 text-clay-accent" />
            </div>
            <div>
              <h3 className="text-base font-bold text-clay-text">
                Recent Projects
              </h3>
              <p className="text-xs text-clay-subtle">
                Click any project to resume in the Algorithm Workspace
              </p>
            </div>
          </div>
          <ClayBadge tone="neutral">{filteredProjects.length} projects</ClayBadge>
        </div>

        {filteredProjects.length === 0 ? (
          <ClayPanel className="p-8 text-center text-sm text-clay-subtle">
            No projects match &ldquo;{searchQuery}&rdquo;. Try clearing your search.
          </ClayPanel>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-separate border-spacing-y-2.5 text-left text-sm">
              <thead>
                <tr className="text-[11px] font-semibold uppercase tracking-wider text-clay-subtle">
                  <th className="px-4 py-1">Project Name</th>
                  <th className="px-4 py-1 hidden sm:table-cell">Category</th>
                  <th className="px-4 py-1 hidden md:table-cell">Complexity</th>
                  <th className="px-4 py-1 hidden lg:table-cell">Dataset Size</th>
                  <th className="px-4 py-1">Status</th>
                  <th className="px-4 py-1 hidden sm:table-cell">Updated</th>
                  <th className="px-4 py-1 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredProjects.map((proj) => (
                  <tr
                    key={proj.id}
                    className="clay-inset transition-colors hover:bg-clay-surface-elevated/40"
                  >
                    <td className="rounded-l-clay-sm px-4 py-3.5 font-semibold text-clay-text">
                      {proj.name}
                    </td>
                    <td className="hidden sm:table-cell px-4 py-3.5 text-xs text-clay-muted">
                      {proj.category}
                    </td>
                    <td className="hidden md:table-cell px-4 py-3.5 font-mono text-xs text-clay-cyan">
                      {proj.complexity}
                    </td>
                    <td className="hidden lg:table-cell px-4 py-3.5 font-mono text-xs text-clay-muted">
                      n = {proj.size}
                    </td>
                    <td className="px-4 py-3.5">
                      <ClayBadge tone={proj.statusTone} dot>
                        {proj.status}
                      </ClayBadge>
                    </td>
                    <td className="hidden sm:table-cell px-4 py-3.5 text-xs text-clay-subtle">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {proj.updatedAt}
                      </span>
                    </td>
                    <td className="rounded-r-clay-sm px-4 py-3.5 text-right">
                      <ClayButton
                        variant="ghost"
                        size="sm"
                        onClick={() => onOpenProject(proj)}
                      >
                        Open
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </ClayButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </ClayCard>

      {/* Compact Backend Status Footer Card */}
      {!projectsOnly && (
        <ClayCard className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
          <div className="flex items-center gap-3">
            <ClayBadge
              tone={
                status === 'online'
                  ? 'emerald'
                  : status === 'checking'
                    ? 'amber'
                    : 'rose'
              }
              dot
            >
              Backend {status}
            </ClayBadge>
            <span className="text-xs text-clay-muted">
              {health
                ? `${health.app_name} v${health.version} · DB: ${health.database}`
                : 'Using realistic sample data until backend integration is connected.'}
            </span>
          </div>
          <span className="font-mono text-[11px] text-clay-subtle">
            SQLite · FastAPI · Docker Ready
          </span>
        </ClayCard>
      )}
    </div>
  );
}
