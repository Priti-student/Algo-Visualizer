import { motion } from 'framer-motion';
import {
  Activity,
  BarChart3,
  Cpu,
  GitBranch,
  Layers,
  Network,
  Search,
  Sparkles,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: Sparkles, status: 'Active' },
  { id: 'sorting', label: 'Sorting', icon: BarChart3, status: 'Soon' },
  { id: 'searching', label: 'Searching', icon: Search, status: 'Soon' },
  { id: 'graphs', label: 'Graph & Paths', icon: Network, status: 'Soon' },
  { id: 'trees', label: 'Trees & Heaps', icon: GitBranch, status: 'Soon' },
  { id: 'dp', label: 'Dynamic Prog.', icon: Layers, status: 'Soon' },
];

export function Sidebar({ activeSection, onSelectSection, apiStatus }) {
  return (
    <aside className="hidden lg:flex w-72 shrink-0 flex-col gap-5 p-5">
      <div className="clay-surface flex items-center gap-3.5 p-4">
        <div className="clay-button-accent flex h-11 w-11 shrink-0 items-center justify-center rounded-clay-sm">
          <Cpu className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <h1 className="truncate text-base font-bold tracking-tight text-clay-text">
            AlgoVisualizer
          </h1>
          <p className="truncate text-xs text-clay-subtle">
            Dark Clay Studio
          </p>
        </div>
      </div>

      <nav className="clay-surface flex flex-1 flex-col gap-2 p-4">
        <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-widest text-clay-subtle">
          Modules
        </p>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <motion.button
              key={item.id}
              type="button"
              onClick={() => onSelectSection(item.id)}
              whileHover={{ x: 2 }}
              whileTap={{ scale: 0.98 }}
              className={`group flex w-full items-center justify-between rounded-clay-sm px-3.5 py-2.5 text-sm font-medium transition-all ${
                isActive
                  ? 'clay-button-accent shadow-clay-accent'
                  : 'text-clay-muted hover:bg-clay-surface-elevated/60 hover:text-clay-text'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon
                  className={`h-4 w-4 ${
                    isActive ? 'text-white' : 'text-clay-subtle group-hover:text-clay-cyan'
                  }`}
                />
                <span>{item.label}</span>
              </span>
              {!isActive && (
                <span className="rounded-full bg-clay-inset px-2 py-0.5 text-[10px] font-medium text-clay-subtle">
                  {item.status}
                </span>
              )}
            </motion.button>
          );
        })}
      </nav>

      <div className="clay-surface-sm flex items-center gap-3 p-4">
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${
            apiStatus === 'online'
              ? 'border-clay-emerald/30 bg-clay-emerald/15 text-clay-emerald'
              : apiStatus === 'checking'
                ? 'border-clay-amber/30 bg-clay-amber/15 text-clay-amber'
                : 'border-clay-rose/30 bg-clay-rose/15 text-clay-rose'
          }`}
        >
          <Activity className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold text-clay-text">
            Backend API
          </p>
          <p className="truncate text-[11px] text-clay-subtle capitalize">
            {apiStatus === 'online'
              ? 'FastAPI Connected'
              : apiStatus === 'checking'
                ? 'Connecting...'
                : 'Offline / Standby'}
          </p>
        </div>
      </div>
    </aside>
  );
}
