import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  BarChart3,
  Cpu,
  FolderKanban,
  GitBranch,
  LayoutDashboard,
  Network,
  Search,
  TerminalSquare,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'workspace', label: 'Algorithm Workspace', icon: TerminalSquare },
  { id: 'sorting', label: 'Sorting Lab', icon: BarChart3, tag: '3 live' },
  { id: 'searching', label: 'Searching Lab', icon: Search, tag: '1 live' },
  { id: 'projects', label: 'Recent Projects', icon: FolderKanban },
  { id: 'graphs', label: 'Graphs & Trees', icon: Network, tag: 'Soon' },
  { id: 'structures', label: 'Data Structures', icon: GitBranch, tag: '6' },
];

function SidebarContent({ activeSection, onSelectSection, apiStatus, onClose }) {
  return (
    <div className="flex h-full flex-col gap-5 p-5">
      <div className="clay-surface flex items-center justify-between gap-3 p-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="clay-button-accent flex h-10 w-10 shrink-0 items-center justify-center rounded-clay-sm">
            <Cpu className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-base font-bold tracking-tight text-clay-text">
              AlgoVisualizer
            </h1>
            <p className="truncate text-[11px] text-clay-subtle">
              Dark Clay Studio
            </p>
          </div>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="clay-inset flex h-8 w-8 items-center justify-center rounded-full text-clay-muted hover:text-clay-text lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <nav className="clay-surface flex flex-1 flex-col gap-1.5 p-4 overflow-y-auto">
        <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-widest text-clay-subtle">
          Navigation
        </p>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <motion.button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectSection(item.id);
                if (onClose) onClose();
              }}
              whileHover={{ x: 2 }}
              whileTap={{ scale: 0.98 }}
              className={`group flex w-full items-center justify-between rounded-clay-sm px-3.5 py-2.5 text-sm font-medium transition-all ${
                isActive
                  ? 'clay-button-accent shadow-clay-accent'
                  : 'text-clay-muted hover:bg-clay-surface-elevated/60 hover:text-clay-text'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive
                      ? 'text-white'
                      : 'text-clay-subtle group-hover:text-clay-cyan'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </span>
              {item.tag && !isActive && (
                <span className="rounded-full bg-clay-inset px-2 py-0.5 text-[10px] font-medium text-clay-subtle">
                  {item.tag}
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
          <p className="text-xs font-semibold text-clay-text">Backend API</p>
          <p className="truncate text-[11px] text-clay-subtle">
            {apiStatus === 'online'
              ? 'FastAPI Connected'
              : apiStatus === 'checking'
                ? 'Connecting...'
                : 'Local Preview Mode'}
          </p>
        </div>
      </div>
    </div>
  );
}

export function Sidebar({
  activeSection,
  onSelectSection,
  apiStatus,
  mobileOpen,
  onCloseMobile,
}) {
  return (
    <>
      <aside className="hidden lg:block w-72 shrink-0 sticky top-0 h-screen">
        <SidebarContent
          activeSection={activeSection}
          onSelectSection={onSelectSection}
          apiStatus={apiStatus}
        />
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onCloseMobile}
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="fixed inset-y-0 left-0 z-50 w-72 bg-clay-canvas/95 backdrop-blur-md lg:hidden"
            >
              <SidebarContent
                activeSection={activeSection}
                onSelectSection={onSelectSection}
                apiStatus={apiStatus}
                onClose={onCloseMobile}
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
