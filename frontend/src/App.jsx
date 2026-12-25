import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Database,
  Layers,
  Server,
  Sparkles,
  CheckCircle2,
  Palette,
  Box,
} from 'lucide-react';
import { AppShell } from './components/layout';
import {
  ClayBadge,
  ClayButton,
  ClayCard,
  ClayInput,
  ClayPanel,
} from './components/ui';
import { useHealth } from './hooks/useHealth';

const SECTION_TITLES = {
  overview: 'Foundation Workspace',
  sorting: 'Sorting Visualizer',
  searching: 'Searching Visualizer',
  graphs: 'Graph & Pathfinding',
  trees: 'Trees & Heaps',
  dp: 'Dynamic Programming',
};

const STACK_CARDS = [
  {
    title: 'Frontend Engine',
    detail: 'React 18 + Vite + Framer Motion',
    tone: 'accent',
    icon: Sparkles,
  },
  {
    title: 'Backend API',
    detail: 'Python FastAPI with CORS & v1 Router',
    tone: 'cyan',
    icon: Server,
  },
  {
    title: 'Database Layer',
    detail: 'SQLite with SQLAlchemy 2.0 ORM',
    tone: 'emerald',
    icon: Database,
  },
  {
    title: 'Containerization',
    detail: 'Docker & Docker Compose Ready',
    tone: 'amber',
    icon: Box,
  },
];

const PREVIEW_BARS = [38, 66, 52, 88, 44, 74, 94, 58, 82, 48, 70, 62];

export default function App() {
  const [activeSection, setActiveSection] = useState('overview');
  const [sampleInput, setSampleInput] = useState('38, 66, 52, 88, 44');
  const { health, status, error, refresh } = useHealth(30000);

  return (
    <AppShell
      activeSection={activeSection}
      onSelectSection={setActiveSection}
      apiStatus={status}
      onRefresh={refresh}
      title={SECTION_TITLES[activeSection] || 'Algorithm Visualizer'}
    >
      <div className="flex flex-col gap-6">
        {/* Hero Card */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
        >
          <ClayCard elevated className="relative overflow-hidden p-6 sm:p-8">
            <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-clay-accent/15 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 left-10 h-56 w-56 rounded-full bg-clay-cyan/10 blur-3xl" />

            <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <ClayBadge tone="accent" dot>
                    Phase 1 · UI Foundation
                  </ClayBadge>
                  <ClayBadge tone="neutral">Dark Claymorphism</ClayBadge>
                </div>

                <h1 className="text-2xl font-extrabold tracking-tight text-clay-text sm:text-4xl">
                  Algorithm Visualizer Studio
                </h1>
                <p className="text-sm leading-relaxed text-clay-muted sm:text-base">
                  A tactile, dark claymorphic workspace built to visualize, step
                  through, and compare classic algorithms. The frontend, FastAPI
                  backend, SQLite database, and Docker environment are wired up
                  and ready for upcoming modules.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <ClayButton variant="accent" onClick={refresh}>
                    Verify Backend Connection
                  </ClayButton>
                  <ClayButton
                    variant="ghost"
                    onClick={() => setActiveSection('overview')}
                  >
                    <Palette className="h-4 w-4 text-clay-cyan" />
                    Inspect Design System
                  </ClayButton>
                </div>
              </div>

              {/* Tactile Mini Visualizer Preview */}
              <ClayPanel className="flex h-44 w-full shrink-0 items-end justify-between gap-2 p-5 lg:w-80">
                {PREVIEW_BARS.map((height, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ height: 0, opacity: 0.4 }}
                    animate={{ height: `${height}%`, opacity: 1 }}
                    transition={{
                      delay: idx * 0.04,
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

        {/* Architecture Stack Grid */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {STACK_CARDS.map((card, index) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08 + index * 0.05, duration: 0.35 }}
              >
                <ClayCard interactive className="flex h-full flex-col gap-4 p-5">
                  <div className="flex items-center justify-between">
                    <div className="clay-inset flex h-11 w-11 items-center justify-center rounded-clay-sm">
                      <Icon className="h-5 w-5 text-clay-cyan" />
                    </div>
                    <ClayBadge tone={card.tone}>Ready</ClayBadge>
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-clay-text">
                      {card.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-clay-muted">
                      {card.detail}
                    </p>
                  </div>
                </ClayCard>
              </motion.div>
            );
          })}
        </div>

        {/* Lower Split: Live API Status & Design System Tokens */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <ClayCard elevated className="flex flex-col gap-4 p-6 xl:col-span-7">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Server className="h-5 w-5 text-clay-accent" />
                <h3 className="text-base font-bold text-clay-text">
                  Backend Health &amp; Telemetry
                </h3>
              </div>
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
                {status}
              </ClayBadge>
            </div>

            <ClayPanel className="font-mono text-xs p-5 text-clay-muted overflow-x-auto">
              {health ? (
                <pre className="m-0 leading-relaxed text-[#b9c6e4]">
                  {JSON.stringify(health, null, 2)}
                </pre>
              ) : (
                <div className="flex items-center gap-2 text-clay-subtle">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>
                    {error
                      ? `Could not connect to API: ${error}`
                      : 'Waiting for FastAPI response...'}
                  </span>
                </div>
              )}
            </ClayPanel>
          </ClayCard>

          <ClayCard elevated className="flex flex-col gap-4 p-6 xl:col-span-5">
            <div className="flex items-center gap-2.5">
              <Layers className="h-5 w-5 text-clay-cyan" />
              <h3 className="text-base font-bold text-clay-text">
                Reusable Clay Controls
              </h3>
            </div>

            <ClayInput
              id="sample-dataset"
              label="Dataset Input Preview"
              value={sampleInput}
              onChange={(e) => setSampleInput(e.target.value)}
              placeholder="Enter comma-separated values"
            />

            <div className="flex flex-wrap gap-2 pt-1">
              <ClayBadge tone="accent">Indigo Accent</ClayBadge>
              <ClayBadge tone="cyan">Cyan Active</ClayBadge>
              <ClayBadge tone="emerald">Sorted</ClayBadge>
              <ClayBadge tone="amber">Comparing</ClayBadge>
              <ClayBadge tone="rose">Swap</ClayBadge>
            </div>

            <div className="mt-auto grid grid-cols-2 gap-3 pt-2">
              <ClayButton variant="accent" size="sm">
                Primary Clay
              </ClayButton>
              <ClayButton variant="ghost" size="sm">
                Secondary Clay
              </ClayButton>
            </div>
          </ClayCard>
        </div>
      </div>
    </AppShell>
  );
}
