import { RefreshCw, Cpu } from 'lucide-react';
import { ClayBadge, ClayButton } from '../ui';

export function TopBar({ apiStatus, onRefresh, title = 'Foundation Workspace' }) {
  const statusTone =
    apiStatus === 'online'
      ? 'emerald'
      : apiStatus === 'checking'
        ? 'amber'
        : 'rose';

  const statusLabel =
    apiStatus === 'online'
      ? 'API Online'
      : apiStatus === 'checking'
        ? 'Checking API'
        : 'API Offline';

  return (
    <header className="clay-surface flex flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-6">
      <div className="flex items-center gap-3">
        <div className="clay-button-accent flex h-10 w-10 items-center justify-center rounded-clay-sm lg:hidden">
          <Cpu className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-lg font-bold tracking-tight text-clay-text sm:text-xl">
            {title}
          </h2>
          <p className="text-xs text-clay-subtle">
            React · Vite · Tailwind · Framer Motion · FastAPI · SQLite
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <ClayBadge tone={statusTone} dot>
          {statusLabel}
        </ClayBadge>
        <ClayButton
          variant="ghost"
          size="sm"
          onClick={onRefresh}
          aria-label="Refresh API status"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Check API</span>
        </ClayButton>
      </div>
    </header>
  );
}
